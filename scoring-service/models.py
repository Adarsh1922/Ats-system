from pydantic import BaseModel, Field
from typing import List, Literal, Optional
from datetime import datetime, timezone

# Request Models
class ScoringRequest(BaseModel):
    submissionId: str  # MongoDB _id of the submission to score
    userId: Optional[str] = None

# Response Models
class QuestionScore(BaseModel):
    questionId: str
    questionNumber: int
    questionType: Literal["mcq", "multiple-choice", "coding", "text"]  # Accept both formats
    question: str
    userAnswer: str
    correctAnswer: Optional[str] = None  # For MCQ
    score: float  # 0-10
    maxScore: float = 10.0
    feedback: str  # AI-generated feedback
    
class ScoringResult(BaseModel):
    submissionId: str
    userId: Optional[str] = None
    candidateEmail: str
    candidateName: str
    totalScore: float  # 0-100
    maxScore: float = 100.0
    percentage: float  # 0-100
    questionScores: List[QuestionScore]
    overallFeedback: str
    scoredAt: datetime
    
class ScoringResponse(BaseModel):
    success: bool
    scoreId: str
    result: ScoringResult
    message: str
