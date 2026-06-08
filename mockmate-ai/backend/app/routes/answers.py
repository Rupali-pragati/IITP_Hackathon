from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.answer import Answer
from app.models.question import Question
from app.models.user import User
from app.schemas.answer import AnswerCreate, AnswerResponse

router = APIRouter(prefix="/answers", tags=["Answers"])


@router.post("", response_model=AnswerResponse, status_code=status.HTTP_201_CREATED)
def submit_answer(
    payload: AnswerCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from app.models.interview import Interview

    question = (
        db.query(Question)
        .join(Interview, Question.interview_id == Interview.id)
        .filter(Question.id == payload.question_id, Interview.user_id == current_user.id)
        .first()
    )
    if not question:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found")

    existing = db.query(Answer).filter(Answer.question_id == payload.question_id).first()
    if existing:
        existing.answer_text = payload.answer_text
        db.commit()
        db.refresh(existing)
        return AnswerResponse.model_validate(existing)

    answer = Answer(question_id=payload.question_id, answer_text=payload.answer_text)
    db.add(answer)
    db.commit()
    db.refresh(answer)
    return AnswerResponse.model_validate(answer)
