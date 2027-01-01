
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application
    app_name: str = "BriefReady API"

    # Database
    database_url: str = "sqlite:///./briefready.db"

    # Frontend CORS
    cors_origins: str = "http://localhost:5173"

    # Aria AI
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    aria_max_file_size_mb: int = 10

    # WhatsApp Cloud API
    whatsapp_access_token: str = ""
    whatsapp_phone_number_id: str = ""
    whatsapp_verify_token: str = ""
    whatsapp_api_version: str = "v22.0"
    whatsapp_admin_key: str = ""
    whatsapp_app_secret: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
