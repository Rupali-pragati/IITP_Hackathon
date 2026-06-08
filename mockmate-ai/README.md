# MockMate AI

AI-powered interview preparation platform. Practice mock interviews, upload resumes, get AI-based evaluation and feedback, and track your progress over time.

## Features

- **Authentication** — Register, login, JWT-based sessions
- **Resume Analysis** — Upload PDF resumes, extract skills, education, projects, and experience
- **Mock Interviews** — HR, Technical, or Mixed interview types
- **Question Generation** — 10 tailored questions per session (rule-based, ready for Gemini/OpenAI)
- **Answer Submission** — Step-by-step interview flow with progress tracking
- **AI Evaluation** — Technical, communication, and confidence scores with feedback
- **Reports & Dashboard** — Interview reports, analytics, and progress tracking
- **Dark Mode** — Modern responsive UI with theme toggle

## Tech Stack

| Layer    | Technologies                                      |
|----------|---------------------------------------------------|
| Backend  | FastAPI, Python 3.11+, SQLAlchemy, SQLite, JWT   |
| Frontend | React, Vite, React Router, Axios, Tailwind CSS   |
| DevOps   | Docker, docker-compose                            |

## Project Structure

```
mockmate-ai/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Settings & env vars
│   │   ├── database.py          # SQLAlchemy setup
│   │   ├── models/              # Database models
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── routes/              # API endpoints
│   │   ├── services/            # Business logic & AI layer
│   │   └── utils/               # Security helpers
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios API client
│   │   ├── components/          # Reusable UI components
│   │   ├── context/             # Auth & theme context
│   │   └── pages/               # Route pages
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── README.md
```

## Quick Start (Local Development)

### Prerequisites

- Python 3.11+
- Node.js 18+
- npm

### Backend Setup

```bash
cd mockmate-ai/backend

# Create virtual environment (recommended)
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
copy .env.example .env    # Windows
# cp .env.example .env    # macOS/Linux

# Run server
uvicorn app.main:app --reload
```

Backend runs at **http://localhost:8000**

- Swagger UI: http://localhost:8000/docs
- OpenAPI JSON: http://localhost:8000/openapi.json

### Frontend Setup

```bash
cd mockmate-ai/frontend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env    # Windows
# cp .env.example .env    # macOS/Linux

# Run dev server
npm run dev
```

Frontend runs at **http://localhost:5173**

## Docker Setup

```bash
cd mockmate-ai
docker-compose up --build
```

- Frontend: http://localhost
- Backend API: http://localhost:8000

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | `/auth/register`            | Register new user        |
| POST   | `/auth/login`               | Login & get JWT          |
| GET    | `/auth/me`                  | Current user profile     |
| POST   | `/resumes/upload`           | Upload PDF resume        |
| GET    | `/resumes`                  | List user resumes        |
| GET    | `/resumes/{id}`             | Get resume details       |
| DELETE | `/resumes/{id}`             | Delete resume            |
| POST   | `/interviews`               | Create interview         |
| GET    | `/interviews`               | List interviews          |
| GET    | `/interviews/{id}`          | Get interview            |
| DELETE | `/interviews/{id}`          | Delete interview         |
| POST   | `/generate-questions`       | Generate 10 questions    |
| POST   | `/answers`                  | Submit answer            |
| POST   | `/evaluate`                 | Evaluate interview       |
| GET    | `/report/{interview_id}`    | Get interview report     |
| GET    | `/dashboard`                | Dashboard analytics      |

## Environment Variables

### Backend (`backend/.env`)

```env
SECRET_KEY=your-super-secret-key
DATABASE_URL=sqlite:///./mockmate.db
CORS_ORIGINS=http://localhost:5173
AI_PROVIDER=rule_based
GEMINI_API_KEY=
OPENAI_API_KEY=
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000
```

## AI Provider Architecture

The platform uses a provider pattern for easy AI integration:

- **rule_based** (default) — Works out of the box, no API keys needed
- **gemini** — Set `AI_PROVIDER=gemini` and `GEMINI_API_KEY`
- **openai** — Set `AI_PROVIDER=openai` and `OPENAI_API_KEY`

Provider files:
- `backend/app/services/ai_providers/base.py`
- `backend/app/services/ai_providers/rule_based.py`
- `backend/app/services/ai_providers/gemini.py`
- `backend/app/services/ai_providers/openai_provider.py`

## Future Extensions (Architecture Ready)

- Voice interviews & speech-to-text
- Company-specific interview templates
- Recruiter dashboard
- Interview history & analytics
- Gemini / OpenAI powered question generation and evaluation

## License

MIT
