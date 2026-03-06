"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base
from app.models import Patient, Note  # noqa: F401 - register models with Base
from app.routers import patients

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patients.router)


@app.get("/health")
def health():
    """Health check endpoint for load balancers and monitoring."""
    return {"status": "ok"}


@app.on_event("startup")
def startup():
    """Ensure database tables exist on startup and run migrations."""
    Base.metadata.create_all(bind=engine)
    # Add soap column to notes if it doesn't exist
    from sqlalchemy import text
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE notes ADD COLUMN IF NOT EXISTS soap JSONB"))
