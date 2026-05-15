from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timezone
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ats-dev")

client = MongoClient(MONGODB_URI)
db = client[DATABASE_NAME]

# Collections
interview_submissions_collection = db["interview_submissions"]
interview_scores_collection = db["interview_scores"]

def get_submission_by_id(submission_id: str) -> dict:
    """Retrieve interview submission by MongoDB _id"""
    try:
        return interview_submissions_collection.find_one({"_id": ObjectId(submission_id)})
    except Exception as e:
        print(f"Error fetching submission: {e}")
        return None

def save_score(score_data: dict) -> str:
    """Save scoring result to MongoDB"""
    score_data["scoredAt"] = datetime.now(timezone.utc)
    result = interview_scores_collection.insert_one(score_data)
    return str(result.inserted_id)

def get_score_by_submission_id(submission_id: str) -> dict:
    """Get score for a specific submission"""
    return interview_scores_collection.find_one({"submissionId": submission_id})

def get_scores_by_user_id(user_id: str) -> list:
    """Get all scores for a user - handles both string and ObjectId formats"""
    try:
        # Try to query with both string and ObjectId formats using $or
        try:
            user_oid = ObjectId(user_id)
            # Query for both ObjectId and string versions
            query = {"$or": [{"userId": user_oid}, {"userId": user_id}]}
            scores = list(interview_scores_collection.find(query).sort("scoredAt", -1))
            
            # Convert ObjectId userId to string for JSON serialization
            for score in scores:
                if "userId" in score and not isinstance(score["userId"], str):
                    score["userId"] = str(score["userId"])
            
            return scores
        except Exception as e:
            print(f"Error with ObjectId conversion: {e}")
            # Fallback to string-only query
            scores = list(interview_scores_collection.find({"userId": user_id}).sort("scoredAt", -1))
            return scores
    except Exception as e:
        print(f"Error fetching scores for user {user_id}: {e}")
        return []
