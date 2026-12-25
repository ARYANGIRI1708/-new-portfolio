import logging
from typing import Any, Dict, Optional, Set

import resend

from ..config import get_settings

logger = logging.getLogger(__name__)

# In-memory guard alongside DB email_sent flag and Resend Idempotency-Key header
_SENT_IDEMPOTENCY_KEYS: Set[str] = set()


def send_email_notification(
    *,
    subject: str,
    text_body: str,
    reply_to: Optional[str] = None,
    recipient_override: Optional[str] = None,
    from_override: Optional[str] = None,
    reply_to_enabled: bool = True,
    idempotency_key: Optional[str] = None,
) -> Dict[str, Any]:
    """Send an email via Resend and return the real delivery result.

    Never simulates success: returns explicit status ('sent', 'not_configured',
    'skipped_duplicate', or 'failed') along with provider_id or error detail.
    """
    settings = get_settings()
    recipient = (recipient_override or settings.contact_recipient_email or "").strip()
    from_email = (from_override or settings.resend_from_email or "onboarding@resend.dev").strip()

    if idempotency_key and idempotency_key in _SENT_IDEMPOTENCY_KEYS:
        return {
            "sent": True,
            "status": "skipped_duplicate",
            "provider_id": None,
            "error": None,
            "recipient": recipient or None,
            "from_email": from_email,
        }

    if not settings.resend_api_key:
        return {
            "sent": False,
            "status": "not_configured",
            "provider_id": None,
            "error": "RESEND_API_KEY is not configured in the backend environment.",
            "recipient": recipient or None,
            "from_email": from_email,
        }

    if not recipient:
        return {
            "sent": False,
            "status": "not_configured",
            "provider_id": None,
            "error": "No recipient email configured in Notification Settings or .env.",
            "recipient": None,
            "from_email": from_email,
        }

    params: Dict[str, Any] = {
        "from": from_email,
        "to": [recipient],
        "subject": subject,
        "text": text_body,
    }
    if reply_to_enabled and reply_to:
        params["reply_to"] = reply_to

    try:
        resend.api_key = settings.resend_api_key
        options: Dict[str, Any] = {}
        if idempotency_key:
            options["idempotency_key"] = idempotency_key
        result = resend.Emails.send(params, options=options) if options else resend.Emails.send(params)
        provider_id = result.get("id") if isinstance(result, dict) else getattr(result, "id", None)

        if idempotency_key:
            _SENT_IDEMPOTENCY_KEYS.add(idempotency_key)

        logger.info(
            "Resend email accepted: provider_id=%s to=%s reply_to=%s idempotency_key=%s",
            provider_id,
            recipient,
            bool(reply_to_enabled and reply_to),
            idempotency_key or "none",
        )

        return {
            "sent": True,
            "status": "sent",
            "provider_id": provider_id,
            "error": None,
            "recipient": recipient,
            "from_email": from_email,
        }
    except Exception as exc:
        logger.exception("Resend delivery failed: %s", exc)
        return {
            "sent": False,
            "status": "failed",
            "provider_id": None,
            "error": str(exc),
            "recipient": recipient,
            "from_email": from_email,
        }
