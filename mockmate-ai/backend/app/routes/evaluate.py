import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.answer import Answer
from app.models.evaluation import Evaluation
from app.models.interview import Interview
from app.models.user import User
from app.schemas.evaluation import EvaluateRequest, EvaluateResponse
from app.services.evaluator import evaluate_interview

router = APIRouter(tags=["Evaluation"])


@router.post("/evaluate", response_model=EvaluateResponse)
async def evaluate(
    payload: EvaluateRequest,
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

    qa_pairs = []
    for question in interview.questions:
        answer_text = question.answer.answer_text if question.answer else ""
        qa_pairs.append({
            "question_text": question.question_text,
            "answer_text": answer_text,
            "category": question.category,
        })

    result = await evaluate_interview(interview.role, interview.type, qa_pairs)

    suggestions = result.get("improvement_suggestions", [])
    suggestions_text = json.dumps(suggestions)

    evaluation = db.query(Evaluation).filter(Evaluation.interview_id == interview.id).first()
    if evaluation:
        evaluation.technical_score = result["technical_score"]
        evaluation.communication_score = result["communication_score"]
        evaluation.confidence_score = result["confidence_score"]
        evaluation.overall_score = result["overall_score"]
        evaluation.feedback = result["feedback"]
        evaluation.improvement_suggestions = suggestions_text
    else:
        evaluation = Evaluation(
            interview_id=interview.id,
            technical_score=result["technical_score"],
            communication_score=result["communication_score"],
            confidence_score=result["confidence_score"],
            overall_score=result["overall_score"],
            feedback=result["feedback"],
            improvement_suggestions=suggestions_text,
        )
        db.add(evaluation)

    interview.status = "completed"
    db.commit()

    return EvaluateResponse(
        technical_score=result["technical_score"],
        communication_score=result["communication_score"],
        confidence_score=result["confidence_score"],
        overall_score=result["overall_score"],
        feedback=result["feedback"],
        improvement_suggestions=suggestions,
    )
