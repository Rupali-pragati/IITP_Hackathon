import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.interview import Interview
from app.models.user import User
from app.schemas.dashboard import ReportQuestionItem, ReportResponse

router = APIRouter(tags=["Reports"])


@router.get("/report/{interview_id}", response_model=ReportResponse)
def get_report(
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

    questions = []
    for q in interview.questions:
        questions.append(ReportQuestionItem(
            id=q.id,
            question_text=q.question_text,
            category=q.category,
            answer_text=q.answer.answer_text if q.answer else None,
        ))

    suggestions = []
    evaluation = interview.evaluation
    if evaluation and evaluation.improvement_suggestions:
        try:
            suggestions = json.loads(evaluation.improvement_suggestions)
        except json.JSONDecodeError:
            suggestions = [evaluation.improvement_suggestions]

    return ReportResponse(
        interview_id=interview.id,
        role=interview.role,
        level=interview.level,
        type=interview.type,
        status=interview.status,
        created_at=interview.created_at,
        questions=questions,
        technical_score=evaluation.technical_score if evaluation else None,
        communication_score=evaluation.communication_score if evaluation else None,
        confidence_score=evaluation.confidence_score if evaluation else None,
        overall_score=evaluation.overall_score if evaluation else None,
        feedback=evaluation.feedback if evaluation else None,
        improvement_suggestions=suggestions,
    )
