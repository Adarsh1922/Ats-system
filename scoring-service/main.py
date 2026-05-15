from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import ScoringRequest, ScoringResponse, ScoringResult, QuestionScore
from scorer import score_submission
from database import get_submission_by_id, save_score, get_score_by_submission_id, get_scores_by_user_id
from datetime import datetime, timezone

app = FastAPI(title="Interview Scoring Service")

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
        "service": "Interview Scoring API",
        "version": "1.0.0",
        "status": "running"
    }

@app.post("/score-interview", response_model=ScoringResponse)
async def score_interview(request: ScoringRequest):
    """
    Score an interview submission
    Fetches submission from MongoDB, scores each answer, stores results
    """
    try:
        print(f"📥 Scoring request for submission: {request.submissionId}")
        
        # Check if already scored
        existing_score = get_score_by_submission_id(request.submissionId)
        if existing_score:
            print(f"⚠ Submission already scored, returning existing score")
            existing_score.pop("_id", None)
            return ScoringResponse(
                success=True,
                scoreId=str(existing_score.get("_id", "")),
                result=ScoringResult(**existing_score),
                message="Submission already scored (returning cached result)"
            )
        
        # Fetch submission from database
        submission = get_submission_by_id(request.submissionId)
        
        if not submission:
            raise HTTPException(status_code=404, detail="Submission not found")
        
        print(f"✓ Found submission for {submission.get('candidateName', 'Unknown')}")
        
        # Score the submission
        scoring_result = score_submission(submission)
        
        # Prepare result object
        # Handle userId - ensure it's a string for Pydantic, but store as ObjectId in DB
        user_id_raw = submission.get("userId") or request.userId
        user_id_str = None
        user_id_obj = None
        
        if user_id_raw:
            # Convert to string for Pydantic model
            if isinstance(user_id_raw, str):
                user_id_str = user_id_raw
                try:
                    from bson import ObjectId
                    user_id_obj = ObjectId(user_id_raw)
                except:
                    user_id_obj = user_id_raw
            else:
                # It's already an ObjectId
                user_id_str = str(user_id_raw)
                user_id_obj = user_id_raw
        
        result_data = {
            "submissionId": request.submissionId,
            "userId": user_id_str,  # String for Pydantic
            "candidateEmail": submission.get("candidateEmail", "unknown@example.com"),
            "candidateName": submission.get("candidateName", "Unknown Candidate"),
            "totalScore": scoring_result["totalScore"],
            "maxScore": scoring_result["maxScore"],
            "percentage": scoring_result["percentage"],
            "questionScores": scoring_result["questionScores"],
            "overallFeedback": scoring_result["overallFeedback"],
            "scoredAt": datetime.now(timezone.utc)
        }
        
        # Save to MongoDB with ObjectId for userId
        try:
            # Create a copy for database storage with ObjectId userId
            db_data = result_data.copy()
            db_data["userId"] = user_id_obj  # Use ObjectId for database
            score_id = save_score(db_data)
            print(f"✓ Score saved to MongoDB: {score_id}")
        except Exception as db_error:
            print(f"⚠ Warning: Could not save to MongoDB: {db_error}")
            score_id = "not-saved"
        
        return ScoringResponse(
            success=True,
            scoreId=score_id,
            result=ScoringResult(**result_data),
            message="Interview scored successfully"
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error scoring interview: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to score interview: {str(e)}")

@app.get("/score/{submission_id}")
async def get_score(submission_id: str):
    """
    Retrieve score for a specific submission
    """
    try:
        score = get_score_by_submission_id(submission_id)
        
        if not score:
            raise HTTPException(status_code=404, detail="Score not found")
        
        # Remove MongoDB _id field
        score.pop("_id", None)
        
        return {
            "success": True,
            "score": score
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve score: {str(e)}")

@app.get("/scores/user/{user_id}")
async def get_user_scores(user_id: str):
    """
    Get all scores for a specific user
    """
    try:
        scores = get_scores_by_user_id(user_id)
        
        # Remove MongoDB _id fields
        for score in scores:
            score.pop("_id", None)
        
        return {
            "success": True,
            "count": len(scores),
            "scores": scores
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve scores: {str(e)}")

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
