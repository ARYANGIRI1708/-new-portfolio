from typing import Optional

from fastapi import APIRouter, HTTPException, Request, Response, status
from pydantic import BaseModel, Field

from ..auth_store import (
    CSRF_COOKIE_NAME,
    CSRF_HEADER_NAME,
    SESSION_COOKIE_NAME,
    check_rate_limit,
    clear_failed_attempts,
    create_session,
    get_admin_username,
    get_valid_session,
    initialize_admin_password,
    is_admin_initialized,
    record_failed_attempt,
    reset_admin_password,
    revoke_session,
    verify_admin_password,
    verify_csrf_for_session,
    verify_env_secret,
)
from ..config import get_settings

router = APIRouter(prefix="/admin/auth", tags=["admin-auth"])


class AdminSetupIn(BaseModel):
    admin_secret_key: str = Field(..., min_length=8)
    password: str = Field(..., min_length=10, max_length=128)
    username: str = Field(default="admin", min_length=3, max_length=50)


class AdminLoginIn(BaseModel):
    password: Optional[str] = Field(default=None, min_length=1, max_length=128)
    admin_secret_key: Optional[str] = Field(default=None, min_length=1, max_length=256)


class AdminRecoverIn(BaseModel):
    recovery_key: str = Field(..., min_length=8)
    new_password: str = Field(..., min_length=10, max_length=128)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _enforce_rate_limit(request: Request, scope: str) -> str:
    key = f"{scope}:{_client_ip(request)}"
    allowed, retry_after = check_rate_limit(key)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Too many failed attempts. Try again in {retry_after} seconds.",
            headers={"Retry-After": str(retry_after)},
        )
    return key


def _set_auth_cookies(response: Response, raw_token: str, csrf_token: str) -> None:
    settings = get_settings()
    max_age = settings.admin_session_ttl_minutes * 60
    secure_flag = settings.is_production

    # HTTP-only session cookie — inaccessible to JavaScript
    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=raw_token,
        max_age=max_age,
        httponly=True,
        secure=secure_flag,
        samesite="lax",
        path="/",
    )
    # Readable CSRF cookie paired with X-CSRF-Token header (double-submit pattern)
    response.set_cookie(
        key=CSRF_COOKIE_NAME,
        value=csrf_token,
        max_age=max_age,
        httponly=False,
        secure=secure_flag,
        samesite="lax",
        path="/",
    )


def _clear_auth_cookies(response: Response) -> None:
    settings = get_settings()
    secure_flag = settings.is_production
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/", httponly=True, secure=secure_flag, samesite="lax")
    response.delete_cookie(key=CSRF_COOKIE_NAME, path="/", httponly=False, secure=secure_flag, samesite="lax")


@router.get("/status")
def auth_status() -> dict:
    """Public metadata for the admin login UI (never exposes secrets)."""
    settings = get_settings()
    return {
        "initialized": is_admin_initialized(),
        "auth_configured": settings.has_admin_auth,
        "recovery_configured": settings.has_recovery_key,
        "session_ttl_minutes": settings.admin_session_ttl_minutes,
    }


@router.post("/setup", status_code=status.HTTP_201_CREATED)
def setup_admin(payload: AdminSetupIn, request: Request, response: Response) -> dict:
    """Secure one-time admin initialization gated by ADMIN_SECRET_KEY."""
    settings = get_settings()
    expected_secret = settings.admin_secret_key or settings.admin_api_key
    if not expected_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ADMIN_SECRET_KEY is not configured on the server.",
        )

    if is_admin_initialized():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Admin account is already initialized.",
        )

    rate_key = _enforce_rate_limit(request, "setup")
    if not verify_env_secret(payload.admin_secret_key, expected_secret):
        record_failed_attempt(rate_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid ADMIN_SECRET_KEY.",
        )

    clear_failed_attempts(rate_key)
    info = initialize_admin_password(payload.password, admin_username=payload.username)
    raw_token, csrf_token, session = create_session(username=info["username"])
    _set_auth_cookies(response, raw_token, csrf_token)

    return {
        "authenticated": True,
        "initialized": True,
        "username": info["username"],
        "expires_at": session["expires_at"].isoformat(),
        "message": "Admin account initialized successfully.",
    }


@router.post("/login")
def login_admin(payload: AdminLoginIn, request: Request, response: Response) -> dict:
    """Authenticate using the initialized admin password or ADMIN_SECRET_KEY."""
    settings = get_settings()
    rate_key = _enforce_rate_limit(request, "login")

    if not payload.password and not payload.admin_secret_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either password or admin_secret_key.",
        )

    authenticated = False
    if payload.password and is_admin_initialized():
        authenticated = verify_admin_password(payload.password)

    if not authenticated and payload.admin_secret_key:
        expected_secret = settings.admin_secret_key or settings.admin_api_key
        if not expected_secret:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="ADMIN_SECRET_KEY is not configured on the server.",
            )
        authenticated = verify_env_secret(payload.admin_secret_key, expected_secret)

    if not authenticated:
        record_failed_attempt(rate_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials.",
        )

    clear_failed_attempts(rate_key)
    username = get_admin_username()
    raw_token, csrf_token, session = create_session(username=username)
    _set_auth_cookies(response, raw_token, csrf_token)

    return {
        "authenticated": True,
        "username": username,
        "expires_at": session["expires_at"].isoformat(),
        "csrf_header": CSRF_HEADER_NAME,
    }


@router.get("/session")
def check_session(request: Request) -> dict:
    """Validate the current HTTP-only admin session cookie server-side."""
    token = request.cookies.get(SESSION_COOKIE_NAME)
    session = get_valid_session(token)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated or session expired.",
        )
    return {
        "authenticated": True,
        "username": session["username"],
        "expires_at": session["expires_at"].isoformat(),
    }


@router.post("/recover")
def recover_admin(payload: AdminRecoverIn, request: Request, response: Response) -> dict:
    """Reset the admin password using ADMIN_RECOVERY_KEY and revoke all active sessions."""
    settings = get_settings()
    if not settings.has_recovery_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ADMIN_RECOVERY_KEY is not configured on the server.",
        )

    rate_key = _enforce_rate_limit(request, "recover")
    if not verify_env_secret(payload.recovery_key, settings.admin_recovery_key):
        record_failed_attempt(rate_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid ADMIN_RECOVERY_KEY.",
        )

    clear_failed_attempts(rate_key)
    info = reset_admin_password(payload.new_password)
    _clear_auth_cookies(response)
    return {
        "recovered": True,
        "username": info["username"],
        "message": "Admin password has been reset. All previous sessions were revoked.",
    }


@router.post("/logout")
def logout_admin(request: Request, response: Response) -> dict:
    """Revoke the active server-side session and clear HTTP-only + CSRF cookies."""
    token = request.cookies.get(SESSION_COOKIE_NAME)
    session = get_valid_session(token)

    if session:
        csrf_header = request.headers.get(CSRF_HEADER_NAME)
        if not verify_csrf_for_session(session, csrf_header):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid or missing CSRF token.",
            )
        revoke_session(token)

    _clear_auth_cookies(response)
    return {"authenticated": False, "message": "Logged out successfully."}
