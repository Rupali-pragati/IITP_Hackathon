from pydantic import BaseModel


class EvaluateRequest(BaseModel):
    interview_id: int


class EvaluateResponse(BaseModel):
    technical_score: float
    communication_score: float
    confidence_score: float
    overall_score: float
    feedback: str
    improvement_suggestions: list[str]
