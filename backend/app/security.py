import secrets
from typing import Optional

from fastapi import Header, HTTPException, Request, status

from .auth_store import (
    CSRF_HEADER_NAME,
    SESSION_COOKIE_NAME,
    get_valid_session,
    verify_csrf_for_session,
)
from .config import get_settings

_UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def require_admin(
    request: Request,
    x_admin_api_key: Optional[str] = Header(default=None, alias="X-Admin-API-Key"),
    x_csrf_token: Optional[str] = Header(default=None, alias=CSRF_HEADER_NAME),
) -> str:
    """Protect admin CRUD, message management, and upload routes.

    Accepts either:
    1. A valid, non-expired HTTP-only session cookie (`portfolio_admin_session`),
       with a matching `X-CSRF-Token` header on state-changing methods.
    2. A valid `X-Admin-API-Key` header matching `ADMIN_API_KEY`.

    Fail-closed: returns 503 if neither auth secret is configured.
    """
    settings = get_settings()

    # 1. Cookie session authentication (browser Admin panel)
    session_token = request.cookies.get(SESSION_COOKIE_NAME)
    if session_token:
        session = get_valid_session(session_token)
        if not session:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session is invalid or has expired. Please log in again.",
            )
        if request.method in _UNSAFE_METHODS and not verify_csrf_for_session(session, x_csrf_token):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid or missing CSRF token.",
            )
        return session.get("username", "admin")

    # 2. Programmatic API key authentication (CLI / server automation)
    if not settings.has_admin_auth:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin API is disabled because ADMIN_API_KEY / ADMIN_SECRET_KEY is not configured.",
        )

    if x_admin_api_key and settings.admin_api_key and secrets.compare_digest(x_admin_api_key, settings.admin_api_key):
        return "admin"

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required. Log in or provide a valid X-Admin-API-Key header.",
    )
