"""OpenAI API provider - ready for integration."""

from app.services.ai_providers.base import AIEvaluationProvider, AIQuestionProvider, GeneratedQuestion


class OpenAIQuestionProvider(AIQuestionProvider):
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
        # TODO: Integrate OpenAI API
        raise NotImplementedError("OpenAI integration pending. Set AI_PROVIDER=rule_based for now.")


class OpenAIEvaluationProvider(AIEvaluationProvider):
    def __init__(self, api_key: str):
        self.api_key = api_key

    async def evaluate(
        self,
        role: str,
        interview_type: str,
        qa_pairs: list[dict],
    ) -> dict:
        # TODO: Integrate OpenAI API for evaluation
        raise NotImplementedError("OpenAI evaluation integration pending.")
