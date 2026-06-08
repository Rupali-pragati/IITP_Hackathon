from typing import Optional

from app.config import get_settings
from app.services.ai_providers.base import AIQuestionProvider
from app.services.ai_providers.gemini import GeminiQuestionProvider
from app.services.ai_providers.openai_provider import OpenAIQuestionProvider
from app.services.ai_providers.rule_based import RuleBasedQuestionProvider, GeneratedQuestion
from app.services.resume_context import ResumeContext


def get_question_provider() -> AIQuestionProvider:
    settings = get_settings()
    provider = settings.AI_PROVIDER.lower()

    if provider == "gemini" and settings.GEMINI_API_KEY:
        return GeminiQuestionProvider(settings.GEMINI_API_KEY)
    if provider == "openai" and settings.OPENAI_API_KEY:
        return OpenAIQuestionProvider(settings.OPENAI_API_KEY)
    return RuleBasedQuestionProvider()


async def generate_interview_questions(
    role: str,
    experience_level: str,
    interview_type: str,
    count: int = 10,
    resume: Optional[ResumeContext] = None,
) -> list[GeneratedQuestion]:
    provider = get_question_provider()
    return await provider.generate_questions(
        role, experience_level, interview_type, count, resume=resume
    )
