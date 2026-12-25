from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from ..schemas import (
    ContactMessageIn,
    ContactMessageOut,
    ContactMessageRecord,
    ContactStatusUpdate,
    TestEmailIn,
    TestEmailOut,
)
from ..security import require_admin
from ..services.email_service import send_email_notification
from ..store import create_record, delete_record, get_singleton, list_records, update_record

router = APIRouter(tags=["contact"])


@router.post("/contact", response_model=ContactMessageOut, status_code=status.HTTP_201_CREATED)
def submit_contact_message(payload: ContactMessageIn) -> ContactMessageOut:
    # 1. Save FIRST so a failed email notification NEVER loses the visitor message.
    record = create_record(
        "contact_messages",
        {
            "name": payload.name.strip(),
            "email": str(payload.email),
            "subject": payload.subject.strip(),
            "message": payload.message.strip(),
            "status": "new",
            "email_sent": False,
        },
    )
    msg_id = record.get("id")

    # 2. Load live notification settings & send via Resend with idempotency key.
    notif = get_singleton("notification_settings")
    if not notif.get("notify_on_contact", True):
        return ContactMessageOut(
            id=msg_id,
            status="received",
            message="Thank you for reaching out. Your message has been saved.",
            email_sent=False,
            notification_status="disabled",
            provider_id=None,
            notification_error=None,
        )

    delivery = send_email_notification(
        subject=f"[Portfolio Contact] {payload.subject.strip()}",
        text_body=(
            f"New message from {payload.name.strip()} ({payload.email})\n\n"
            f"Subject: {payload.subject.strip()}\n\n"
            f"{payload.message.strip()}"
        ),
        reply_to=str(payload.email),
        recipient_override=notif.get("recipient_email"),
        from_override=notif.get("from_email"),
        reply_to_enabled=bool(notif.get("reply_to_sender", True)),
        idempotency_key=f"contact-{msg_id}" if msg_id else None,
    )

    # 3. Update email_sent flag on the saved row without ever deleting on failure.
    if msg_id and delivery["sent"]:
        update_record("contact_messages", msg_id, {"email_sent": True})

    return ContactMessageOut(
        id=msg_id,
        status="received",
        message="Thank you for reaching out. Your message has been saved.",
        email_sent=bool(delivery["sent"]),
        notification_status=delivery["status"],
        provider_id=delivery["provider_id"],
        notification_error=delivery["error"],
    )


@router.get("/admin/messages", response_model=List[ContactMessageRecord], dependencies=[Depends(require_admin)])
def list_contact_messages() -> List[ContactMessageRecord]:
    return [ContactMessageRecord(**row) for row in list_records("contact_messages", order_by="created_at", desc=True)]


@router.get("/admin/messages/{message_id}", response_model=ContactMessageRecord, dependencies=[Depends(require_admin)])
def get_contact_message(message_id: str) -> ContactMessageRecord:
    rows = list_records("contact_messages", order_by="created_at", desc=True)
    for row in rows:
        if row["id"] == message_id:
            return ContactMessageRecord(**row)
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found.")


@router.patch("/admin/messages/{message_id}", response_model=ContactMessageRecord, dependencies=[Depends(require_admin)])
def update_contact_message_status(message_id: str, payload: ContactStatusUpdate) -> ContactMessageRecord:
    updated = update_record("contact_messages", message_id, {"status": payload.status})
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found.")
    return ContactMessageRecord(**updated)


@router.delete("/admin/messages/{message_id}", dependencies=[Depends(require_admin)])
def delete_contact_message(message_id: str) -> dict:
    if not delete_record("contact_messages", message_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found.")
    return {"deleted": True, "id": message_id}


@router.post("/admin/notifications/test", response_model=TestEmailOut, dependencies=[Depends(require_admin)])
def send_test_email(payload: TestEmailIn) -> TestEmailOut:
    """Send a real test notification via Resend and return the exact provider result."""
    notif = get_singleton("notification_settings")
    recipient = str(payload.recipient_email) if payload.recipient_email else notif.get("recipient_email")

    delivery = send_email_notification(
        subject="[Portfolio Test] Email Notification Check",
        text_body=(
            "This is a live test email sent from your Portfolio Admin Dashboard.\n\n"
            f"Timestamp (UTC): {datetime.now(timezone.utc).isoformat()}\n"
            "If you received this message, Resend email integration is working."
        ),
        recipient_override=recipient,
        from_override=notif.get("from_email"),
        reply_to_enabled=False,
    )
    return TestEmailOut(**delivery)
