from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Optional

from app.services.resume_context import ResumeContext


@dataclass
class GeneratedQuestion:
    question_text: str
    category: str


class AIQuestionProvider(ABC):
    """Base class for AI question generation providers."""

    @abstractmethod
    async def generate_questions(
        self,
        role: str,
        experience_level: str,
        interview_type: str,
        count: int = 10,
        resume: Optional[ResumeContext] = None,
    ) -> list[GeneratedQuestion]:
        pass


class AIEvaluationProvider(ABC):
    """Base class for AI evaluation providers."""

    @abstractmethod
    async def evaluate(
        self,
        role: str,
        interview_type: str,
        qa_pairs: list[dict],
    ) -> dict:
        pass
