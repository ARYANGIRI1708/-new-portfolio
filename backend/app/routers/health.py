from fastapi import APIRouter

from ..config import get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.app_env,
        "supabase_configured": settings.has_supabase,
        "storage_bucket": settings.supabase_storage_bucket,
        "resend_configured": settings.has_resend,
        "admin_auth_configured": settings.has_admin_auth,
    }
