from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "Aryan Giri Portfolio API"
    api_prefix: str = "/api"
    frontend_url: str = "http://localhost:5173"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    host: str = "0.0.0.0"
    port: int = 8000

    # Admin Auth & Session Security (server-side secrets only)
    admin_api_key: str = ""
    admin_secret_key: str = ""
    admin_recovery_key: str = ""
    admin_session_ttl_minutes: int = 60
    admin_login_max_attempts: int = 5
    admin_login_window_seconds: int = 300

    # Supabase PostgreSQL & Storage
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_database_url: str = ""
    supabase_storage_bucket: str = "portfolio-media"
    supabase_profile_image_path: str = "profiles/avatar.jpg"
    supabase_resume_path: str = "resumes/resume.pdf"

    # Upload validation limits
    max_image_size_mb: int = 5
    max_pdf_size_mb: int = 10

    # Resend
    resend_api_key: str = ""
    resend_from_email: str = "onboarding@resend.dev"
    contact_recipient_email: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    @property
    def cors_origin_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def has_supabase(self) -> bool:
        return bool(self.supabase_url and (self.supabase_service_role_key or self.supabase_anon_key))

    @property
    def has_service_role(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_role_key)

    @property
    def has_resend(self) -> bool:
        return bool(self.resend_api_key and self.contact_recipient_email)

    @property
    def has_admin_auth(self) -> bool:
        return bool(self.admin_api_key or self.admin_secret_key)

    @property
    def has_recovery_key(self) -> bool:
        return bool(self.admin_recovery_key)


@lru_cache
def get_settings() -> Settings:
    return Settings()
