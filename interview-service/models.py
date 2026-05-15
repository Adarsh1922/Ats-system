from pydantic import BaseModel, Field
from typing import List, Literal, Optional
from datetime import datetime

# Request Models
class GithubFile(BaseModel):
    repository: str
    filePath: str
    extension: str
    lines: List[str]

class QuestionGenerationRequest(BaseModel):
    resume: str
    jobDescription: str
    githubFiles: List[GithubFile]
    userId: Optional[str] = None  # User ID from frontend

# Response Models
class MCQOption(BaseModel):
    option: str
    text: str

class Question(BaseModel):
    id: int
    type: Literal["mcq", "coding", "text"]
    question: str
    options: Optional[List[MCQOption]] = None  # Only for MCQ
    correctAnswer: Optional[str] = None  # Only for MCQ (option letter like "A", "B", etc.)
    language: Optional[str] = None  # Only for coding questions (e.g., "python", "javascript")
    
class InterviewSession(BaseModel):
    sessionId: str
    userId: Optional[str] = None
    questions: List[Question]
    createdAt: datetime
    resume: str
    jobDescription: str
    githubFiles: List[GithubFile]

class QuestionGenerationResponse(BaseModel):
    sessionId: str
    questions: List[Question]
    message: str
