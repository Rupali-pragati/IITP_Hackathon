from pydantic import BaseModel, Field


class GenerateQuestionsRequest(BaseModel):
    interview_id: int
    role: str = Field(..., min_length=2)
    experience_level: str = Field(..., min_length=2)
    interview_type: str = Field(..., pattern="^(HR|Technical|Mixed)$")
    resume_id: int = Field(..., ge=1)


class QuestionResponse(BaseModel):
    id: int
    interview_id: int
    question_text: str
    category: str

    model_config = {"from_attributes": True}


class GenerateQuestionsResponse(BaseModel):
    interview_id: int
    questions: list[QuestionResponse]
    total: int
