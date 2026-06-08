from dataclasses import dataclass


@dataclass
class ResumeContext:
    skills: str = ""
    education: str = ""
    projects: str = ""
    experience: str = ""

    @property
    def skill_list(self) -> list[str]:
        return [s.strip() for s in self.skills.split(",") if s.strip()][:10]

    @property
    def has_projects(self) -> bool:
        return bool(self.projects) and "not clearly identified" not in self.projects.lower()

    @property
    def has_experience(self) -> bool:
        return bool(self.experience) and "not clearly identified" not in self.experience.lower()

    @property
    def project_snippet(self) -> str:
        if not self.has_projects:
            return ""
        return self.projects.split("\n")[0][:150].strip()

    @property
    def experience_snippet(self) -> str:
        if not self.has_experience:
            return ""
        return self.experience.split("\n")[0][:150].strip()
