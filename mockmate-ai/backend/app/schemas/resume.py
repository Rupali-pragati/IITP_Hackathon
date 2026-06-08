from datetime import datetime
from pydantic import BaseModel


class ResumeResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    extracted_text: str
    skills: str
    education: str
    projects: str
    experience: str
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class ResumeListResponse(BaseModel):
    id: int
    filename: str
    skills: str
    uploaded_at: datetime

    model_config = {"from_attributes": True}
