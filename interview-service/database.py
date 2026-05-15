from pymongo import MongoClient
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DATABASE_NAME = os.getenv("DATABASE_NAME", "interview_platform")

client = MongoClient(MONGODB_URI)
db = client[DATABASE_NAME]

# Collections
interview_sessions_collection = db["interview_sessions"]
interview_submissions_collection = db["interview_submissions"]

def save_interview_session(session_data: dict) -> str:
    """Save interview session to MongoDB"""
    session_data["createdAt"] = datetime.utcnow()
    result = interview_sessions_collection.insert_one(session_data)
    return str(result.inserted_id)

def get_interview_session(session_id: str) -> dict:
    """Retrieve interview session from MongoDB"""
    return interview_sessions_collection.find_one({"sessionId": session_id})

def get_all_sessions() -> list:
    """Get all interview sessions"""
    return list(interview_sessions_collection.find().sort("createdAt", -1))
