from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional


class InterviewCreate(BaseModel):
    role: str = Field(..., min_length=2, max_length=255)
    experience_level: str = Field(..., min_length=2, max_length=100)
    interview_type: str = Field(..., pattern="^(HR|Technical|Mixed)$")
    interview_mode: str = Field(default="text", pattern="^(text|verbal)$")
    resume_id: int = Field(..., ge=1)


class InterviewResponse(BaseModel):
    id: int
    user_id: int
    role: str
    level: str
    type: str
    mode: str = "text"
    resume_id: Optional[int] = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class InterviewDetailResponse(InterviewResponse):
    question_count: Optional[int] = 0
    overall_score: Optional[float] = None
