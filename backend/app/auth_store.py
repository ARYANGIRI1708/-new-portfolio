import base64
import hashlib
import hmac
import json
import secrets
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from .config import get_settings

SESSION_COOKIE_NAME = "portfolio_admin_session"
CSRF_COOKIE_NAME = "portfolio_csrf_token"
CSRF_HEADER_NAME = "X-CSRF-Token"

_PBKDF2_ITERATIONS = 310_000
_CREDENTIALS_PATH = Path(__file__).resolve().parents[1] / ".admin_credentials.json"

# Server-side stores (hashed session tokens + per-IP sliding-window rate limiter)
_SESSIONS: Dict[str, dict] = {}
_FAILED_LOGINS: Dict[str, List[float]] = {}


def _sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def hash_secret(secret: str) -> str:
    """Hash a password/secret with PBKDF2-HMAC-SHA256 and a random salt."""
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", secret.encode("utf-8"), salt, _PBKDF2_ITERATIONS)
    return f"pbkdf2_sha256${_PBKDF2_ITERATIONS}${base64.b64encode(salt).decode()}${base64.b64encode(dk).decode()}"


def verify_secret(secret: str, encoded: str) -> bool:
    """Constant-time verification of a password/secret against its stored hash."""
    try:
        scheme, iter_str, salt_b64, dk_b64 = encoded.split("$", 3)
        if scheme != "pbkdf2_sha256":
            return False
        salt = base64.b64decode(salt_b64.encode())
        expected = base64.b64decode(dk_b64.encode())
        actual = hashlib.pbkdf2_hmac("sha256", secret.encode("utf-8"), salt, int(iter_str))
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


# -----------------------------------------------------------------------------
# First-Time Initialization & Credential Persistence
# -----------------------------------------------------------------------------
def _load_credentials() -> Optional[dict]:
    if not _CREDENTIALS_PATH.is_file():
        return None
    try:
        return json.loads(_CREDENTIALS_PATH.read_text(encoding="utf-8"))
    except Exception:
        return None


def _save_credentials(data: dict) -> None:
    _CREDENTIALS_PATH.write_text(json.dumps(data, indent=2), encoding="utf-8")


def is_admin_initialized() -> bool:
    creds = _load_credentials()
    return bool(creds and creds.get("password_hash"))


def initialize_admin_password(password: str, admin_username: str = "admin") -> dict:
    now = datetime.now(timezone.utc).isoformat()
    data = {
        "username": admin_username,
        "password_hash": hash_secret(password),
        "initialized_at": now,
        "updated_at": now,
    }
    _save_credentials(data)
    return {"username": admin_username, "initialized_at": now}


def reset_admin_password(new_password: str) -> dict:
    creds = _load_credentials() or {"username": "admin", "initialized_at": datetime.now(timezone.utc).isoformat()}
    creds["password_hash"] = hash_secret(new_password)
    creds["updated_at"] = datetime.now(timezone.utc).isoformat()
    _save_credentials(creds)
    revoke_all_sessions()
    return {"username": creds["username"], "updated_at": creds["updated_at"]}


def verify_admin_password(password: str) -> bool:
    creds = _load_credentials()
    if not creds or not creds.get("password_hash"):
        return False
    return verify_secret(password, creds["password_hash"])


def get_admin_username() -> str:
    creds = _load_credentials()
    return (creds or {}).get("username", "admin")


def verify_env_secret(provided: str, expected: str) -> bool:
    if not provided or not expected:
        return False
    return secrets.compare_digest(provided, expected)


# -----------------------------------------------------------------------------
# Server-Side Sessions (Opaque token -> SHA-256 hash stored server-side)
# -----------------------------------------------------------------------------
def purge_expired_sessions() -> None:
    now = datetime.now(timezone.utc)
    expired = [k for k, v in _SESSIONS.items() if v["expires_at"] <= now or v.get("revoked")]
    for key in expired:
        _SESSIONS.pop(key, None)


def create_session(username: str = "admin", ttl_minutes: Optional[int] = None) -> Tuple[str, str, dict]:
    purge_expired_sessions()
    settings = get_settings()
    ttl = ttl_minutes if ttl_minutes is not None else settings.admin_session_ttl_minutes
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=ttl)

    raw_token = secrets.token_urlsafe(48)
    csrf_token = secrets.token_urlsafe(32)
    token_hash = _sha256_hex(raw_token)

    record = {
        "username": username,
        "csrf_hash": _sha256_hex(csrf_token),
        "created_at": now,
        "expires_at": expires_at,
        "revoked": False,
    }
    _SESSIONS[token_hash] = record
    return raw_token, csrf_token, record


def get_valid_session(raw_token: Optional[str]) -> Optional[dict]:
    if not raw_token:
        return None
    purge_expired_sessions()
    record = _SESSIONS.get(_sha256_hex(raw_token))
    if not record or record.get("revoked"):
        return None
    if record["expires_at"] <= datetime.now(timezone.utc):
        _SESSIONS.pop(_sha256_hex(raw_token), None)
        return None
    return record


def verify_csrf_for_session(session: dict, csrf_header: Optional[str]) -> bool:
    if not csrf_header:
        return False
    return secrets.compare_digest(_sha256_hex(csrf_header), session["csrf_hash"])


def revoke_session(raw_token: Optional[str]) -> bool:
    if not raw_token:
        return False
    removed = _SESSIONS.pop(_sha256_hex(raw_token), None)
    return removed is not None


def revoke_all_sessions() -> int:
    count = len(_SESSIONS)
    _SESSIONS.clear()
    return count


# -----------------------------------------------------------------------------
# Sliding-Window Rate Limiting (Login & Recovery)
# -----------------------------------------------------------------------------
def _prune_attempts(key: str, window_seconds: int) -> List[float]:
    now = time.monotonic()
    cutoff = now - window_seconds
    attempts = [ts for ts in _FAILED_LOGINS.get(key, []) if ts >= cutoff]
    _FAILED_LOGINS[key] = attempts
    return attempts


def check_rate_limit(client_key: str) -> Tuple[bool, int]:
    """Return (allowed, retry_after_seconds)."""
    settings = get_settings()
    attempts = _prune_attempts(client_key, settings.admin_login_window_seconds)
    if len(attempts) >= settings.admin_login_max_attempts:
        retry_after = max(1, int(settings.admin_login_window_seconds - (time.monotonic() - attempts[0])))
        return False, retry_after
    return True, 0


def record_failed_attempt(client_key: str) -> None:
    settings = get_settings()
    attempts = _prune_attempts(client_key, settings.admin_login_window_seconds)
    attempts.append(time.monotonic())
    _FAILED_LOGINS[client_key] = attempts


def clear_failed_attempts(client_key: str) -> None:
    _FAILED_LOGINS.pop(client_key, None)
