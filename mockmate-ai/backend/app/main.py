import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import inspect, text

from app.config import get_settings
from app.database import Base, engine
from app.routes import auth, resumes, interviews, questions, answers, evaluate, reports, dashboard

settings = get_settings()


def _run_migrations():
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if "interviews" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("interviews")}
        if "mode" not in columns:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE interviews ADD COLUMN mode VARCHAR(20) DEFAULT 'text'"))
                conn.commit()
        if "resume_id" not in columns:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE interviews ADD COLUMN resume_id INTEGER"))
                conn.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    _run_migrations()
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered interview preparation platform",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(interviews.router)
app.include_router(questions.router)
app.include_router(answers.router)
app.include_router(evaluate.router)
app.include_router(reports.router)
app.include_router(dashboard.router)


@app.get("/", tags=["Health"])
def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}
