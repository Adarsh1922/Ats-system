"""
Proctoring Service - FastAPI Application
Real-time AI proctoring with WebSocket support
"""
import os
import uuid
import json
import asyncio
from datetime import datetime
from typing import Dict, Optional, Set
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from models import (
    SessionStartRequest, 
    SessionStartResponse, 
    Warning, 
    WarningType,
    ProctoringSession
)
from database import (
    create_session,
    get_session,
    update_session,
    increment_warning_count,
    add_warning,
    terminate_session,
    end_session,
    increment_frames_processed,
    update_absence_count,
    store_profile_encoding
)
from detector import analyze_frame, encode_face_from_url, encode_face_from_image
from services.storage_service import get_storage_service

load_dotenv()

# Configuration
MAX_WARNINGS = int(os.getenv("MAX_WARNINGS", "3"))
CONSECUTIVE_ABSENCE_THRESHOLD = 5  # Number of consecutive frames without user before warning

# Active WebSocket connections
active_connections: Dict[str, WebSocket] = {}
# Session data cache
session_cache: Dict[str, dict] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    print("[Proctoring] Starting service...")
    # Initialize storage service
    storage_service = get_storage_service()
    print(f"[Proctoring] Max warnings: {MAX_WARNINGS}")
    print(f"[Proctoring] Storage initialized")
    yield
    print("[Proctoring] Shutting down...")


app = FastAPI(
    title="AI Proctoring Service",
    description="Real-time AI-powered proctoring for interviews",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {
        "service": "AI Proctoring Service",
        "version": "1.0.0",
        "status": "running",
        "max_warnings": MAX_WARNINGS
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "active_sessions": len(active_connections)
    }


@app.post("/session/start", response_model=SessionStartResponse)
async def start_session(request: SessionStartRequest):
    """Start a new proctoring session"""
    try:
        session_id = str(uuid.uuid4())
        
        # Fetch profile image from MongoDB and extract face encoding
        # NOTE: Face matching is disabled due to dlib compatibility issues on Windows
        # The service will still detect faces, just won't match against profile
        profile_encoding = None
        storage_service = get_storage_service()
        
        try:
            # Fetch profile image from MongoDB
            profile_image = await storage_service.fetch_profile_image_from_mongodb(request.user_id)
            
            if profile_image is not None:
                print(f"[Proctoring] Profile image loaded from MongoDB for user {request.user_id}")
                # Extract face encoding for matching during proctoring
                profile_encoding = encode_face_from_image(profile_image)
                if profile_encoding:
                    print(f"[Proctoring] Profile face encoding extracted successfully")
                    print(f"[Proctoring] Face matching ENABLED - will verify user identity")
                else:
                    print(f"[Proctoring] WARNING: Could not extract face from profile image")
                    print(f"[Proctoring] Face matching disabled - no face found in profile")
            else:
                print(f"[Proctoring] No profile image found in MongoDB for user {request.user_id}")
                print(f"[Proctoring] Face matching disabled - no profile image available")
        except Exception as img_error:
            print(f"[Proctoring] Error loading profile image: {img_error}")
            print(f"[Proctoring] Face matching disabled due to error")
        
        # Create session in database
        session_data = {
            "session_id": session_id,
            "user_id": request.user_id,
            "profile_encoding": profile_encoding,
            "warning_count": 0,
            "warnings": [],
            "is_active": True,
            "is_terminated": False,
            "started_at": datetime.utcnow(),
            "frames_processed": 0,
            "consecutive_absence_count": 0
        }
        
        # Try to save to database, but continue even if it fails
        try:
            create_session(session_data)
        except Exception as db_error:
            print(f"[Proctoring] Warning: Could not save to database: {db_error}")
            print("[Proctoring] Continuing with in-memory session only")
        
        # Cache session data (always cache even if DB fails)
        session_cache[session_id] = session_data
        
        print(f"[Proctoring] Session started: {session_id} for user {request.user_id}")
        
        return SessionStartResponse(
            session_id=session_id,
            message="Proctoring session started successfully"
        )
        
    except Exception as e:
        print(f"[Proctoring] Error starting session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/session/{session_id}/end")
async def end_proctoring_session(session_id: str):
    """End a proctoring session"""
    try:
        # Remove from active connections
        if session_id in active_connections:
            del active_connections[session_id]
        
        # Remove from cache
        if session_id in session_cache:
            del session_cache[session_id]
        
        # Update database (try but don't fail)
        try:
            end_session(session_id)
        except Exception as db_error:
            print(f"[Proctoring] Warning: Could not update database: {db_error}")
        
        print(f"[Proctoring] Session ended: {session_id}")
        
        return {"success": True, "message": "Session ended"}
        
    except Exception as e:
        print(f"[Proctoring] Error ending session: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/session/{session_id}")
async def get_session_info(session_id: str):
    """Get session information"""
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Remove MongoDB _id
    session.pop("_id", None)
    return session


@app.websocket("/ws/proctor/{session_id}")
async def websocket_endpoint(websocket: WebSocket, session_id: str):
    """WebSocket endpoint for real-time proctoring"""
    await websocket.accept()
    
    # Verify session exists
    session = session_cache.get(session_id) or get_session(session_id)
    if not session:
        await websocket.send_json({
            "type": "error",
            "message": "Session not found"
        })
        await websocket.close(code=4004)
        return
    
    if session.get("is_terminated"):
        await websocket.send_json({
            "type": "error",
            "message": "Session has been terminated"
        })
        await websocket.close(code=4003)
        return
    
    # Store connection
    active_connections[session_id] = websocket
    print(f"[WebSocket] Client connected: {session_id}")
    
    try:
        while True:
            # Receive message
            data = await websocket.receive_text()
            message = json.loads(data)
            
            msg_type = message.get("type")
            
            if msg_type == "ping":
                await websocket.send_json({"type": "pong"})
                
            elif msg_type == "frame":
                # Process frame
                frame_data = message.get("data")
                if frame_data:
                    await process_frame(session_id, frame_data, websocket)
                    
    except WebSocketDisconnect:
        print(f"[WebSocket] Client disconnected: {session_id}")
    except Exception as e:
        print(f"[WebSocket] Error: {e}")
    finally:
        # Cleanup
        if session_id in active_connections:
            del active_connections[session_id]


async def process_frame(session_id: str, frame_data: str, websocket: WebSocket):
    """Process a frame and check for violations"""
    try:
        # Get session from cache or database
        session = session_cache.get(session_id)
        if not session:
            session = get_session(session_id)
            if session:
                session_cache[session_id] = session
        
        if not session or session.get("is_terminated"):
            return
        
        profile_encoding = session.get("profile_encoding")
        
        # Analyze frame
        analysis = analyze_frame(frame_data, profile_encoding)
        
        # Increment frames processed (try but don't fail)
        try:
            increment_frames_processed(session_id)
        except Exception:
            pass
        
        # Handle absence detection
        if not analysis["has_face"]:
            absence_count = session.get("consecutive_absence_count", 0) + 1
            try:
                update_absence_count(session_id, absence_count)
            except Exception:
                pass
            session_cache[session_id]["consecutive_absence_count"] = absence_count
            
            if absence_count >= CONSECUTIVE_ABSENCE_THRESHOLD:
                # Add absence warning
                analysis["warnings"].append({
                    "type": "absence",
                    "message": f"User absent for {absence_count} consecutive frames"
                })
        else:
            # Reset absence count
            try:
                update_absence_count(session_id, 0)
            except Exception:
                pass
            session_cache[session_id]["consecutive_absence_count"] = 0
        
        # Process warnings
        for warning_data in analysis["warnings"]:
            warning_type = warning_data["type"]
            
            # Skip non-critical warnings
            if warning_type == "error":
                continue
            
            # Create warning record
            warning_id = str(uuid.uuid4())
            
            # Save frame locally for evidence
            storage_service = get_storage_service()
            frame_array = storage_service.decode_base64_frame(frame_data)
            frame_path = None
            
            if frame_array is not None:
                user_id = session.get("user_id", "unknown")
                metadata = {
                    "warning_id": warning_id,
                    "warning_type": warning_type,
                    "message": warning_data["message"],
                    "timestamp": datetime.utcnow().isoformat()
                }
                frame_path = await storage_service.save_processed_frame_locally(
                    user_id, session_id, frame_array, metadata
                )
            
            timestamp_now = datetime.utcnow()
            warning = {
                "id": warning_id,
                "session_id": session_id,
                "type": warning_type,
                "message": warning_data["message"],
                "timestamp": timestamp_now.isoformat(),
                "frame_path": frame_path
            }
            
            # Save warning to database (try but don't fail if DB is down)
            try:
                add_warning(warning)
                # Increment warning count in DB
                new_count = increment_warning_count(session_id)
            except Exception as db_error:
                print(f"[Proctoring] Warning: Could not save warning to database: {db_error}")
                # Increment in cache only
                new_count = session_cache[session_id].get("warning_count", 0) + 1
            
            session_cache[session_id]["warning_count"] = new_count
            
            print(f"[Proctoring] Warning #{new_count}: {warning_type} - {warning_data['message']}")
            
            # Send warning to client
            await websocket.send_json({
                "type": "warning",
                "warning": warning,
                "warningCount": new_count
            })
            
            # Check if max warnings exceeded
            if new_count >= MAX_WARNINGS:
                # Terminate session
                reason = f"Maximum warnings ({MAX_WARNINGS}) exceeded"
                try:
                    terminate_session(session_id, reason)
                except Exception:
                    pass
                session_cache[session_id]["is_terminated"] = True
                
                print(f"[Proctoring] Session terminated: {session_id} - {reason}")
                
                # Send termination message
                await websocket.send_json({
                    "type": "termination",
                    "reason": reason,
                    "finalWarningCount": new_count
                })
                
                # Close connection
                await websocket.close(code=4003)
                return
        
        # Send acknowledgment
        await websocket.send_json({"type": "ack"})
        
    except Exception as e:
        print(f"[Proctoring] Error processing frame: {e}")
        await websocket.send_json({
            "type": "error",
            "message": str(e)
        })


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
