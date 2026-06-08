"""Gemini API provider - ready for integration."""

from app.services.ai_providers.base import AIEvaluationProvider, AIQuestionProvider, GeneratedQuestion


class GeminiQuestionProvider(AIQuestionProvider):
    def __init__(self, api_key: str):
        self.api_key = api_key

    async def generate_questions(
        self,
        role: str,
        experience_level: str,
        interview_type: str,
        count: int = 10,
        resume=None,
    ) -> list[GeneratedQuestion]:
        # TODO: Integrate Google Gemini API
        raise NotImplementedError("Gemini integration pending. Set AI_PROVIDER=rule_based for now.")


class GeminiEvaluationProvider(AIEvaluationProvider):
    def __init__(self, api_key: str):
        self.api_key = api_key

    async def evaluate(
        self,
        role: str,
        interview_type: str,
        qa_pairs: list[dict],
    ) -> dict:
        # TODO: Integrate Google Gemini API for evaluation
        raise NotImplementedError("Gemini evaluation integration pending.")
