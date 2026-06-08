from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.evaluation import Evaluation
from app.models.interview import Interview
from app.models.resume import Resume
from app.models.user import User
from app.schemas.interview import InterviewCreate, InterviewDetailResponse, InterviewResponse

router = APIRouter(prefix="/interviews", tags=["Interviews"])


@router.post("", response_model=InterviewResponse, status_code=status.HTTP_201_CREATED)
def create_interview(
    payload: InterviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(Resume).filter(
        Resume.id == payload.resume_id, Resume.user_id == current_user.id
    ).first()
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found")

    interview = Interview(
        user_id=current_user.id,
        role=payload.role,
        level=payload.experience_level,
        type=payload.interview_type,
        mode=payload.interview_mode,
        resume_id=payload.resume_id,
        status="pending",
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)
    return InterviewResponse.model_validate(interview)


@router.get("", response_model=list[InterviewDetailResponse])
def list_interviews(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interviews = (
        db.query(Interview)
        .filter(Interview.user_id == current_user.id)
        .order_by(Interview.created_at.desc())
        .all()
    )
    result = []
    for interview in interviews:
        data = InterviewDetailResponse.model_validate(interview)
        data.question_count = len(interview.questions)
        if interview.evaluation:
            data.overall_score = interview.evaluation.overall_score
        result.append(data)
    return result


@router.get("/{interview_id}", response_model=InterviewDetailResponse)
def get_interview(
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

    data = InterviewDetailResponse.model_validate(interview)
    data.question_count = len(interview.questions)
    if interview.evaluation:
        data.overall_score = interview.evaluation.overall_score
    return data


@router.delete("/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interview(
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
    db.delete(interview)
    db.commit()
    return None
