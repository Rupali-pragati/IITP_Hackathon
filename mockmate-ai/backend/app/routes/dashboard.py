from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.evaluation import Evaluation
from app.models.interview import Interview
from app.models.question import Question
from app.models.user import User
from app.schemas.dashboard import DashboardResponse, RecentInterviewItem

router = APIRouter(tags=["Dashboard"])


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    interviews = (
        db.query(Interview)
        .filter(Interview.user_id == current_user.id)
        .order_by(Interview.created_at.desc())
        .all()
    )

    total_interviews = len(interviews)
    total_questions = (
        db.query(Question)
        .join(Interview)
        .filter(Interview.user_id == current_user.id)
        .count()
    )

    evaluations = (
        db.query(Evaluation)
        .join(Interview)
        .filter(Interview.user_id == current_user.id)
        .all()
    )

    scores = [e.overall_score for e in evaluations if e.overall_score is not None]
    average_score = round(sum(scores) / len(scores), 1) if scores else 0.0
    best_score = max(scores) if scores else 0.0

    recent = []
    for interview in interviews[:5]:
        overall = interview.evaluation.overall_score if interview.evaluation else None
        recent.append(RecentInterviewItem(
            id=interview.id,
            role=interview.role,
            type=interview.type,
            mode=interview.mode or "text",
            status=interview.status,
            overall_score=overall,
            created_at=interview.created_at,
        ))

    return DashboardResponse(
        total_interviews=total_interviews,
        total_questions=total_questions,
        average_score=average_score,
        best_score=best_score,
        recent_interviews=recent,
    )
