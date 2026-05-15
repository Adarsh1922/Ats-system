"""
MongoDB database operations for proctoring service
"""
from pymongo import MongoClient
from datetime import datetime
import os
from dotenv import load_dotenv
from typing import Optional, List, Dict, Any

load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ats-dev")

# Use connection pooling and set connect=False to avoid threading issues
client = MongoClient(
    MONGODB_URI,
    connect=False,  # Lazy connection - connects when first used
    maxPoolSize=50,
    minPoolSize=10,
    serverSelectionTimeoutMS=5000
)
db = client[DATABASE_NAME]

# Collections
proctoring_sessions = db["proctoring_sessions"]
proctoring_warnings = db["proctoring_warnings"]


def create_session(session_data: dict) -> str:
    """Create a new proctoring session"""
    session_data["created_at"] = datetime.utcnow()
    result = proctoring_sessions.insert_one(session_data)
    return str(result.inserted_id)


def get_session(session_id: str) -> Optional[dict]:
    """Get session by ID"""
    return proctoring_sessions.find_one({"session_id": session_id})


def update_session(session_id: str, updates: dict) -> bool:
    """Update session data"""
    updates["updated_at"] = datetime.utcnow()
    result = proctoring_sessions.update_one(
        {"session_id": session_id},
        {"$set": updates}
    )
    return result.modified_count > 0


def increment_warning_count(session_id: str) -> int:
    """Increment warning count and return new count"""
    result = proctoring_sessions.find_one_and_update(
        {"session_id": session_id},
        {
            "$inc": {"warning_count": 1},
            "$set": {"updated_at": datetime.utcnow()}
        },
        return_document=True
    )
    return result.get("warning_count", 0) if result else 0


def add_warning(warning_data: dict) -> str:
    """Add a warning to the database"""
    # Create a copy to avoid modifying the original
    db_warning = warning_data.copy()
    db_warning["created_at"] = datetime.utcnow()
    result = proctoring_warnings.insert_one(db_warning)
    
    # Also add to session's warnings array (with ISO timestamp)
    proctoring_sessions.update_one(
        {"session_id": warning_data["session_id"]},
        {"$push": {"warnings": db_warning}}
    )
    
    return str(result.inserted_id)


def get_session_warnings(session_id: str) -> List[dict]:
    """Get all warnings for a session"""
    return list(proctoring_warnings.find({"session_id": session_id}).sort("created_at", -1))


def terminate_session(session_id: str, reason: str) -> bool:
    """Mark session as terminated"""
    result = proctoring_sessions.update_one(
        {"session_id": session_id},
        {
            "$set": {
                "is_active": False,
                "is_terminated": True,
                "termination_reason": reason,
                "ended_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        }
    )
    return result.modified_count > 0


def end_session(session_id: str) -> bool:
    """End session normally"""
    result = proctoring_sessions.update_one(
        {"session_id": session_id},
        {
            "$set": {
                "is_active": False,
                "ended_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
        }
    )
    return result.modified_count > 0


def increment_frames_processed(session_id: str) -> None:
    """Increment frames processed count"""
    proctoring_sessions.update_one(
        {"session_id": session_id},
        {"$inc": {"frames_processed": 1}}
    )


def update_absence_count(session_id: str, count: int) -> None:
    """Update consecutive absence count"""
    proctoring_sessions.update_one(
        {"session_id": session_id},
        {"$set": {"consecutive_absence_count": count}}
    )


def store_profile_encoding(session_id: str, encoding: List[float]) -> bool:
    """Store the profile face encoding for comparison"""
    result = proctoring_sessions.update_one(
        {"session_id": session_id},
        {"$set": {"profile_encoding": encoding}}
    )
    return result.modified_count > 0


def get_user_sessions(user_id: str) -> List[dict]:
    """Get all sessions for a user"""
    return list(proctoring_sessions.find({"user_id": user_id}).sort("created_at", -1))
