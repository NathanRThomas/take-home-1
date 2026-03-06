"""Application configuration from environment variables."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """App settings loaded from environment."""

    database_url: str = "postgresql://postgres:postgres@localhost:5433/healthcare"
    app_name: str = "Healthcare Dashboard API"
    # Optional: Set ANTHROPIC_API_KEY in .env for LLM-generated summaries
    anthropic_api_key: str | None = None

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
