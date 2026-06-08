import re
from app.config import get_settings
from app.services.ai_providers.base import AIEvaluationProvider
from app.services.ai_providers.gemini import GeminiEvaluationProvider
from app.services.ai_providers.openai_provider import OpenAIEvaluationProvider


TECHNICAL_KEYWORDS = [
    "algorithm", "database", "api", "python", "java", "sql", "code", "function",
    "class", "object", "design", "architecture", "testing", "debug", "performance",
    "scalability", "security", "framework", "library", "module", "variable", "loop",
    "recursion", "complexity", "optimization", "deployment", "server", "client",
    "rest", "graphql", "microservice", "docker", "kubernetes", "cloud",
]

COMMUNICATION_INDICATORS = [
    "because", "therefore", "for example", "in my experience", "i believe",
    "first", "second", "finally", "additionally", "however", "specifically",
    "demonstrated", "achieved", "implemented", "collaborated", "led",
]


class RuleBasedEvaluator:
    def evaluate(self, role: str, interview_type: str, qa_pairs: list[dict]) -> dict:
        if not qa_pairs:
            return self._empty_result()

        technical_scores = []
        communication_scores = []
        confidence_scores = []
        completeness_scores = []

        for pair in qa_pairs:
            answer = pair.get("answer_text", "") or ""
            question = pair.get("question_text", "")
            category = pair.get("category", "General")

            technical_scores.append(self._technical_score(answer, category, interview_type))
            communication_scores.append(self._communication_score(answer))
            confidence_scores.append(self._confidence_score(answer))
            completeness_scores.append(self._completeness_score(answer, question))

        technical = round(sum(technical_scores) / len(technical_scores), 1)
        communication = round(sum(communication_scores) / len(communication_scores), 1)
        confidence = round(sum(confidence_scores) / len(confidence_scores), 1)
        completeness = round(sum(completeness_scores) / len(completeness_scores), 1)

        overall = round((technical * 0.35 + communication * 0.25 + confidence * 0.2 + completeness * 0.2), 1)

        feedback = self._generate_feedback(role, technical, communication, confidence, overall, qa_pairs)
        suggestions = self._generate_suggestions(technical, communication, confidence, completeness, interview_type)

        return {
            "technical_score": technical,
            "communication_score": communication,
            "confidence_score": confidence,
            "overall_score": overall,
            "feedback": feedback,
            "improvement_suggestions": suggestions,
        }

    def _technical_score(self, answer: str, category: str, interview_type: str) -> float:
        if not answer.strip():
            return 20.0

        lower = answer.lower()
        word_count = len(answer.split())
        keyword_hits = sum(1 for kw in TECHNICAL_KEYWORDS if kw in lower)
        keyword_ratio = min(keyword_hits / 5, 1.0)

        base = 40.0
        if category in ("Technical", "Problem Solving") or interview_type == "Technical":
            base = 50.0 + keyword_ratio * 40 + min(word_count / 3, 10)
        elif interview_type == "HR":
            base = 55.0 + min(word_count / 4, 15)
        else:
            base = 45.0 + keyword_ratio * 30 + min(word_count / 3, 15)

        return min(max(base, 25.0), 98.0)

    def _communication_score(self, answer: str) -> float:
        if not answer.strip():
            return 15.0

        lower = answer.lower()
        word_count = len(answer.split())
        indicator_hits = sum(1 for ind in COMMUNICATION_INDICATORS if ind in lower)
        sentences = len(re.split(r"[.!?]+", answer.strip()))

        score = 35.0
        score += min(word_count / 2, 25)
        score += min(indicator_hits * 5, 20)
        score += min(sentences * 3, 15)

        if word_count < 15:
            score -= 15
        if word_count > 200:
            score += 5

        return min(max(score, 20.0), 98.0)

    def _confidence_score(self, answer: str) -> float:
        if not answer.strip():
            return 10.0

        lower = answer.lower()
        word_count = len(answer.split())

        confident_phrases = ["i successfully", "i led", "i implemented", "i achieved", "i designed", "i built"]
        weak_phrases = ["maybe", "i think maybe", "not sure", "i guess", "probably", "kind of"]

        score = 45.0 + min(word_count / 3, 20)
        score += sum(5 for p in confident_phrases if p in lower)
        score -= sum(8 for p in weak_phrases if p in lower)

        if answer.strip().startswith(("I ", "In my")):
            score += 5

        return min(max(score, 20.0), 95.0)

    def _completeness_score(self, answer: str, question: str) -> float:
        if not answer.strip():
            return 10.0

        word_count = len(answer.split())
        question_words = set(question.lower().split())
        answer_words = set(answer.lower().split())
        overlap = len(question_words & answer_words)

        score = 30.0 + min(word_count / 2, 35) + min(overlap * 2, 15)

        if "?" in question and word_count < 20:
            score -= 10

        return min(max(score, 15.0), 95.0)

    def _generate_feedback(
        self, role: str, technical: float, communication: float, confidence: float, overall: float, qa_pairs: int | list
    ) -> str:
        count = len(qa_pairs) if isinstance(qa_pairs, list) else qa_pairs
        performance = "strong" if overall >= 80 else "good" if overall >= 65 else "developing"

        parts = [
            f"Your mock interview performance for the {role} role shows {performance} overall preparation.",
            f"You answered {count} question(s) with an overall score of {overall}/100.",
            f"Technical relevance scored {technical}/100, indicating "
            + ("solid domain knowledge." if technical >= 75 else "room to deepen technical explanations."),
            f"Communication quality scored {communication}/100, suggesting "
            + ("clear and structured responses." if communication >= 75 else "answers could be more structured with examples."),
            f"Confidence scored {confidence}/100, reflecting "
            + ("assertive and decisive language." if confidence >= 75 else "opportunity to use more decisive phrasing."),
        ]
        return " ".join(parts)

    def _generate_suggestions(
        self, technical: float, communication: float, confidence: float, completeness: float, interview_type: str
    ) -> list[str]:
        suggestions = []

        if technical < 75:
            suggestions.append("Include more technical keywords and concrete examples when answering technical questions.")
        if communication < 75:
            suggestions.append("Structure answers using STAR method: Situation, Task, Action, Result.")
        if confidence < 75:
            suggestions.append("Use confident language: 'I implemented', 'I led', 'I achieved' instead of uncertain phrasing.")
        if completeness < 70:
            suggestions.append("Provide more complete answers with specific details relevant to each question.")
        if interview_type == "Technical" and technical < 80:
            suggestions.append("Review core concepts for your target role and practice explaining them aloud.")
        if interview_type == "HR" and communication < 80:
            suggestions.append("Prepare 3-4 behavioral stories that highlight teamwork, leadership, and problem-solving.")

        if not suggestions:
            suggestions = [
                "Continue practicing mock interviews to maintain consistency.",
                "Record yourself answering questions to refine delivery and pacing.",
                "Research the company and role to tailor your responses further.",
            ]

        return suggestions[:5]

    def _empty_result(self) -> dict:
        return {
            "technical_score": 0.0,
            "communication_score": 0.0,
            "confidence_score": 0.0,
            "overall_score": 0.0,
            "feedback": "No answers were submitted for evaluation. Please complete the interview questions first.",
            "improvement_suggestions": ["Answer all interview questions before requesting evaluation."],
        }


def get_evaluation_provider() -> AIEvaluationProvider | RuleBasedEvaluator:
    settings = get_settings()
    provider = settings.AI_PROVIDER.lower()

    if provider == "gemini" and settings.GEMINI_API_KEY:
        return GeminiEvaluationProvider(settings.GEMINI_API_KEY)
    if provider == "openai" and settings.OPENAI_API_KEY:
        return OpenAIEvaluationProvider(settings.OPENAI_API_KEY)
    return RuleBasedEvaluator()


async def evaluate_interview(role: str, interview_type: str, qa_pairs: list[dict]) -> dict:
    provider = get_evaluation_provider()

    if isinstance(provider, RuleBasedEvaluator):
        return provider.evaluate(role, interview_type, qa_pairs)

    return await provider.evaluate(role, interview_type, qa_pairs)
