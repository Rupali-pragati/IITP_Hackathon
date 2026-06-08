from datetime import datetime
from pydantic import BaseModel, Field


class AnswerCreate(BaseModel):
    question_id: int
    answer_text: str = Field(..., min_length=1)


class AnswerResponse(BaseModel):
    id: int
    question_id: int
    answer_text: str
    submitted_at: datetime

    model_config = {"from_attributes": True}
