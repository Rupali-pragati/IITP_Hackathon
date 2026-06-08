from datetime import datetime
from pydantic import BaseModel
from typing import Optional


class ReportQuestionItem(BaseModel):
    id: int
    question_text: str
    category: str
    answer_text: Optional[str] = None


class ReportResponse(BaseModel):
    interview_id: int
    role: str
    level: str
    type: str
    status: str
    created_at: datetime
    questions: list[ReportQuestionItem]
    technical_score: Optional[float] = None
    communication_score: Optional[float] = None
    confidence_score: Optional[float] = None
    overall_score: Optional[float] = None
    feedback: Optional[str] = None
    improvement_suggestions: list[str] = []


class RecentInterviewItem(BaseModel):
    id: int
    role: str
    type: str
    mode: str = "text"
    status: str
    overall_score: Optional[float] = None
    created_at: datetime


class DashboardResponse(BaseModel):
    total_interviews: int
    total_questions: int
    average_score: float
    best_score: float
    recent_interviews: list[RecentInterviewItem]
