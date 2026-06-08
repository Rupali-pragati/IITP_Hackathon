from typing import Optional

from app.services.ai_providers.base import AIQuestionProvider, GeneratedQuestion
from app.services.resume_context import ResumeContext

HR_QUESTIONS = [
    "Tell me about yourself and why you are interested in this {role} role.",
    "What are your greatest strengths and how do they apply to this {role} position?",
    "Describe a challenging situation at work or in a project and how you handled it.",
    "Where do you see yourself as a {role} in the next 3-5 years?",
    "Why should we hire you for this {role} position over other candidates?",
    "How do you handle feedback and criticism in a professional setting?",
    "What motivates you to perform at your best in a {role} role?",
    "How do you prioritize tasks when facing multiple deadlines?",
    "How does your background prepare you for this {role} opportunity?",
    "Do you have any questions for us about the role or company?",
]

TECHNICAL_QUESTIONS = [
    "Explain a core technical concept essential for a {role} and how you've applied it.",
    "What is the difference between SQL and NoSQL databases? When would you choose each?",
    "Describe how REST APIs work and what HTTP methods you commonly use.",
    "How would you debug a production issue in a {role} project?",
    "Explain time complexity and why Big O notation matters in software development.",
    "What is the difference between synchronous and asynchronous programming?",
    "Describe how you would design a scalable system for a {role} use case.",
    "What testing strategies do you follow for applications you build?",
    "How do you ensure code quality and maintainability in your projects?",
    "Walk through your approach to learning a new technology quickly.",
]

BEHAVIORAL_QUESTIONS = [
    "Tell me about a time you worked effectively in a team on a technical project.",
    "Describe a situation where you had to learn something new quickly for a deadline.",
    "Give an example of when you took initiative without being asked.",
    "Tell me about a time you failed and what you learned from it.",
    "Describe how you handle conflict with a teammate or stakeholder.",
]

PROBLEM_SOLVING_QUESTIONS = [
    "How would you approach optimizing a slow database query in production?",
    "Design a system to handle high traffic for a {role} application.",
    "Walk through how you would troubleshoot an API returning 500 errors.",
    "Given limited resources, how would you deliver a {role} project on deadline?",
    "How would you approach a technical problem you've never encountered before?",
]


def _format(template: str, role: str) -> str:
    return template.format(role=role)


def _build_resume_questions(role: str, experience_level: str, resume: ResumeContext) -> list[tuple[str, str]]:
    tailored: list[tuple[str, str]] = []
    skills = resume.skill_list

    if skills:
        tailored.append((
            f"I see {skills[0]} listed on your resume. As a {experience_level} {role}, "
            f"can you walk me through a specific project where you applied {skills[0]}?",
            "Technical",
        ))
    if len(skills) > 1:
        tailored.append((
            f"Your resume highlights {skills[1]}. How would you rate your proficiency, "
            f"and can you give a real example of using it in a {role} context?",
            "Technical",
        ))
    if len(skills) > 2:
        tailored.append((
            f"You have {skills[2]} among your skills. What was the most complex problem "
            f"you solved using this technology?",
            "Problem Solving",
        ))

    if resume.has_projects:
        tailored.append((
            f"Your resume mentions a project: \"{resume.project_snippet}\". "
            f"What was your specific contribution and what was the outcome?",
            "Behavioral",
        ))
        tailored.append((
            f"Regarding the project on your resume — what technical challenges did you face "
            f"and how did you overcome them as a {role}?",
            "Problem Solving",
        ))

    if resume.has_experience:
        tailored.append((
            f"I see this experience on your resume: \"{resume.experience_snippet}\". "
            f"What were your primary responsibilities and key achievements?",
            "HR",
        ))
        tailored.append((
            f"Based on your listed experience, how does it prepare you for this {role} position "
            f"at the {experience_level} level?",
            "HR",
        ))

    if resume.education and "not clearly identified" not in resume.education.lower():
        edu_line = resume.education.split("\n")[0][:100]
        tailored.append((
            f"Your education background includes: \"{edu_line}\". "
            f"How has your academic training supported your journey as a {role}?",
            "HR",
        ))

    skills_summary = ", ".join(skills[:4]) if skills else "your listed skills"
    tailored.append((
        f"Looking at your resume skills ({skills_summary}), which do you consider your strongest "
        f"for this {role} role and why?",
        "Technical",
    ))

    return tailored


class RuleBasedQuestionProvider(AIQuestionProvider):
    async def generate_questions(
        self,
        role: str,
        experience_level: str,
        interview_type: str,
        count: int = 10,
        resume: Optional[ResumeContext] = None,
    ) -> list[GeneratedQuestion]:
        questions: list[GeneratedQuestion] = []

        if interview_type == "HR":
            base_pool = [( _format(q, role), "HR") for q in HR_QUESTIONS] + [
                (_format(q, role) if "{role}" in q else q, "Behavioral") for q in BEHAVIORAL_QUESTIONS
            ]
        elif interview_type == "Technical":
            base_pool = [( _format(q, role), "Technical") for q in TECHNICAL_QUESTIONS] + [
                (_format(q, role) if "{role}" in q else q, "Problem Solving") for q in PROBLEM_SOLVING_QUESTIONS
            ]
        else:
            base_pool = (
                [(_format(q, role), "HR") for q in HR_QUESTIONS[:3]]
                + [(_format(q, role), "Technical") for q in TECHNICAL_QUESTIONS[:3]]
                + [(q, "Behavioral") for q in BEHAVIORAL_QUESTIONS[:2]]
                + [(_format(q, role), "Problem Solving") for q in PROBLEM_SOLVING_QUESTIONS[:2]]
            )

        pool: list[tuple[str, str]] = []

        if resume and (resume.skill_list or resume.has_projects or resume.has_experience):
            resume_questions = _build_resume_questions(role, experience_level, resume)
            if interview_type == "HR":
                pool = resume_questions[:4] + [(t, c) for t, c in base_pool if c in ("HR", "Behavioral")]
            elif interview_type == "Technical":
                pool = resume_questions[:6] + [(t, c) for t, c in base_pool if c in ("Technical", "Problem Solving")]
            else:
                pool = resume_questions[:5] + base_pool
        else:
            pool = base_pool

        prefix = f"As a {experience_level}-level {role} candidate, "
        for i, (text, category) in enumerate(pool[:count]):
            personalized = f"{prefix}{text}" if i < 2 and not text.startswith("I see") and not text.startswith("Your") and not text.startswith("Looking") else text
            questions.append(GeneratedQuestion(question_text=personalized, category=category))

        while len(questions) < count:
            idx = len(questions) % len(base_pool)
            text, category = base_pool[idx]
            questions.append(GeneratedQuestion(question_text=text, category=category))

        return questions[:count]
