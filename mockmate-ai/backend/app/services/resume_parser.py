import re
from dataclasses import dataclass


SKILL_KEYWORDS = [
    "python", "java", "javascript", "typescript", "react", "node", "nodejs",
    "fastapi", "django", "flask", "sql", "mysql", "postgresql", "mongodb",
    "docker", "kubernetes", "aws", "azure", "git", "html", "css", "tailwind",
    "machine learning", "deep learning", "tensorflow", "pytorch", "pandas",
    "numpy", "scikit-learn", "data analysis", "api", "rest", "graphql",
    "c++", "c#", "go", "golang", "rust", "spring", "angular", "vue",
    "linux", "agile", "scrum", "communication", "leadership", "problem solving",
    "algorithms", "data structures", "microservices", "redis", "kafka",
]


@dataclass
class ParsedResume:
    extracted_text: str
    skills: str
    education: str
    projects: str
    experience: str


def extract_section(text: str, headers: list[str]) -> str:
    lines = text.split("\n")
    section_lines = []
    capturing = False

    for line in lines:
        stripped = line.strip()
        lower = stripped.lower()

        if any(header in lower for header in headers) and len(stripped) < 80:
            capturing = True
            continue

        if capturing:
            if stripped and any(
                h in lower
                for h in ["experience", "education", "projects", "skills", "summary", "certification"]
            ) and len(stripped) < 50:
                break
            if stripped:
                section_lines.append(stripped)

    return "\n".join(section_lines[:15])


def extract_skills(text: str) -> str:
    lower_text = text.lower()
    found = []

    for skill in SKILL_KEYWORDS:
        if skill in lower_text and skill.title() not in found:
            found.append(skill.title())

    skills_section = extract_section(text, ["skills", "technical skills", "core competencies"])
    if skills_section:
        extra = re.split(r"[,|•\n;]", skills_section)
        for item in extra:
            cleaned = item.strip()
            if cleaned and len(cleaned) < 40 and cleaned not in found:
                found.append(cleaned)

    return ", ".join(found[:20]) if found else "General technical skills"


def parse_resume_pdf(file_path: str) -> ParsedResume:
    try:
        from pypdf import PdfReader
        reader = PdfReader(file_path)
        pages_text = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                pages_text.append(page_text)
        text = "\n".join(pages_text)
    except Exception:
        text = ""

    if not text.strip():
        text = "Resume content could not be extracted from PDF."

    education = extract_section(text, ["education", "academic", "qualification"])
    projects = extract_section(text, ["projects", "personal projects", "academic projects"])
    experience = extract_section(text, ["experience", "work experience", "employment", "professional experience"])
    skills = extract_skills(text)

    if not education:
        education = "Education details not clearly identified in resume."
    if not projects:
        projects = "Project details not clearly identified in resume."
    if not experience:
        experience = "Experience details not clearly identified in resume."

    return ParsedResume(
        extracted_text=text[:10000],
        skills=skills,
        education=education,
        projects=projects,
        experience=experience,
    )
