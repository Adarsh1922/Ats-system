from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import QuestionGenerationRequest, QuestionGenerationResponse, Question
from llm_service import generate_questions
from database import save_interview_session, get_interview_session
import uuid
from datetime import datetime

app = FastAPI(title="Interview Question Generation Service")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "service": "Interview Question Generation API",
        "version": "1.0.0",
        "status": "running"
    }

@app.post("/generate-questions", response_model=QuestionGenerationResponse)
async def generate_interview_questions(request: QuestionGenerationRequest):
    """
    Generate interview questions based on resume, job description, and GitHub code
    """
    try:
        # Generate session ID
        session_id = str(uuid.uuid4())
        
        # Convert Pydantic models to dicts for LLM
        github_files_dict = [file.model_dump() for file in request.githubFiles]
        
        # Generate questions using Gemini
        questions_data = generate_questions(
            resume=request.resume,
            job_description=request.jobDescription,
            github_files=github_files_dict
        )
        
        # Convert to Question models
        questions = [Question(**q) for q in questions_data]
        
        # Try to save to MongoDB (optional - don't fail if MongoDB is down)
        try:
            session_data = {
                "sessionId": session_id,
                "userId": request.userId,  # Store userId
                "questions": [q.model_dump() for q in questions],
                "resume": request.resume,
                "jobDescription": request.jobDescription,
                "githubFiles": github_files_dict,
                "createdAt": datetime.utcnow()
            }
            
            save_interview_session(session_data)
            print(f"✓ Session saved to MongoDB: {session_id}")
        except Exception as db_error:
            print(f"⚠ Warning: Could not save to MongoDB: {db_error}")
            print("Continuing without MongoDB storage...")
        
        return QuestionGenerationResponse(
            sessionId=session_id,
            questions=questions,
            message="Questions generated successfully"
        )
    
    except Exception as e:
        print(f"Error in generate_interview_questions: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")

@app.get("/session/{session_id}")
async def get_session(session_id: str):
    """
    Retrieve interview session by ID
    """
    try:
        session = get_interview_session(session_id)
        
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        # Remove MongoDB _id field
        session.pop("_id", None)
        
        return session
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve session: {str(e)}")

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
