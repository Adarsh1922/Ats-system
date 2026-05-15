"""
Pydantic models for the proctoring service
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime
from enum import Enum


class WarningType(str, Enum):
    PHONE_DETECTED = "phone_detected"
    MULTIPLE_PERSONS = "multiple_persons"
    UNKNOWN_FACE = "unknown_face"
    HEAD_TURN = "head_turn"
    GAZE_DEVIATION = "gaze_deviation"
    ABSENCE = "absence"


class SessionStartRequest(BaseModel):
    user_id: str
    profile_image_url: Optional[str] = None


class SessionStartResponse(BaseModel):
    session_id: str
    message: str


class Warning(BaseModel):
    id: str
    session_id: str
    type: WarningType
    message: str
    timestamp: datetime
    frame_url: Optional[str] = None
    details: Optional[dict] = None


class ProctoringSession(BaseModel):
    session_id: str
    user_id: str
    profile_image_url: Optional[str] = None
    profile_encoding: Optional[List[float]] = None
    warning_count: int = 0
    warnings: List[Warning] = []
    is_active: bool = True
    is_terminated: bool = False
    termination_reason: Optional[str] = None
    started_at: datetime
    ended_at: Optional[datetime] = None
    frames_processed: int = 0
    consecutive_absence_count: int = 0


class FrameAnalysisResult(BaseModel):
    has_face: bool = False
    face_match: bool = False
    face_count: int = 0
    phone_detected: bool = False
    head_direction: Optional[str] = None
    gaze_direction: Optional[str] = None
    warnings: List[dict] = []


class WebSocketMessage(BaseModel):
    type: Literal["frame", "ping", "pong", "warning", "termination", "ack", "error"]
    data: Optional[str] = None
    timestamp: Optional[int] = None
    warning: Optional[dict] = None
    warning_count: Optional[int] = None
    reason: Optional[str] = None
    final_warning_count: Optional[int] = None
    message: Optional[str] = None


class SessionEndRequest(BaseModel):
    reason: Optional[str] = None
