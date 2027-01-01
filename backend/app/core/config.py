from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "BriefReady API"
    database_url: str = "sqlite:///./briefready.db"
    cors_origins: str = "http://localhost:5173"
    whatsapp_access_token: str = ""
    whatsapp_phone_number_id: str = ""
    whatsapp_verify_token: str = ""
    whatsapp_api_version: str = "v22.0"
    whatsapp_admin_key: str = ""
    whatsapp_app_secret: str = ""
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
