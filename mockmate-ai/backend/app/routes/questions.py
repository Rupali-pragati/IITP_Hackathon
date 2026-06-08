from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.interview import Interview
from app.models.question import Question
from app.models.resume import Resume
from app.models.user import User
from app.schemas.question import GenerateQuestionsRequest, GenerateQuestionsResponse, QuestionResponse
from app.services.question_generator import generate_interview_questions
from app.services.resume_context import ResumeContext

router = APIRouter(tags=["Questions"])


@router.post("/generate-questions", response_model=GenerateQuestionsResponse)
async def generate_questions(
    payload: GenerateQuestionsRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == payload.interview_id, Interview.user_id == current_user.id)
        .first()
    )
    if not interview:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview not found")

    resume = db.query(Resume).filter(
        Resume.id == payload.resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")

    db.query(Question).filter(Question.interview_id == interview.id).delete()

    resume_ctx = ResumeContext(
        skills=resume.skills or "",
        education=resume.education or "",
        projects=resume.projects or "",
        experience=resume.experience or "",
    )

    generated = await generate_interview_questions(
        role=payload.role,
        experience_level=payload.experience_level,
        interview_type=payload.interview_type,
        count=10,
        resume=resume_ctx,
    )

    interview.resume_id = resume.id

    questions = []
    for item in generated:
        question = Question(
            interview_id=interview.id,
            question_text=item.question_text,
            category=item.category,
        )
        db.add(question)
        questions.append(question)

    interview.status = "in_progress"
    db.commit()

    for q in questions:
        db.refresh(q)

    return GenerateQuestionsResponse(
        interview_id=interview.id,
        questions=[QuestionResponse.model_validate(q) for q in questions],
        total=len(questions),
    )


@router.get("/interviews/{interview_id}/questions", response_model=list[QuestionResponse])
def get_interview_questions(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .filter(Interview.id == interview_id, Interview.user_id == current_user.id)
        .first()
    )
    if not interview:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview not found")

    return [QuestionResponse.model_validate(q) for q in interview.questions]
