import re
from pathlib import Path
from typing import Dict, Optional, Set
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status

from ..config import get_settings
from ..database import get_supabase_client
from ..schemas import UploadCategory, UploadResultOut

LOCAL_UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"

IMAGE_MIMES: Set[str] = {"image/jpeg", "image/png", "image/webp"}
IMAGE_EXTS: Set[str] = {".jpg", ".jpeg", ".png", ".webp"}
DOC_MIMES: Set[str] = {"application/pdf"}
DOC_EXTS: Set[str] = {".pdf"}

CATEGORY_RULES: Dict[str, Dict[str, Set[str]]] = {
    "profiles": {"mimes": IMAGE_MIMES, "exts": IMAGE_EXTS},
    "projects": {"mimes": IMAGE_MIMES, "exts": IMAGE_EXTS},
    "certificates": {"mimes": IMAGE_MIMES | DOC_MIMES, "exts": IMAGE_EXTS | DOC_EXTS},
    "resumes": {"mimes": DOC_MIMES, "exts": DOC_EXTS},
}


def _safe_filename(original_name: str, allowed_exts: Set[str]) -> str:
    raw = Path(original_name or "file").name
    ext = Path(raw).suffix.lower()
    if ext not in allowed_exts:
        allowed = ", ".join(sorted(allowed_exts))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext or '(none)'}'. Allowed: {allowed}.",
        )
    stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", Path(raw).stem).strip("-") or "asset"
    return f"{stem}-{uuid4().hex[:8]}{ext}"


def get_public_asset_url(path: str) -> Optional[str]:
    """Resolve a public URL from Supabase Storage portfolio-media bucket."""
    settings = get_settings()
    client = get_supabase_client()
    if not client or not path:
        return None
    try:
        return client.storage.from_(settings.supabase_storage_bucket).get_public_url(path)
    except Exception:
        return None


async def validate_and_upload_file(category: UploadCategory, file: UploadFile) -> UploadResultOut:
    """Validate file MIME type, extension, and size, then upload to Supabase Storage
    (or local fallback folder backend/uploads/<category>/ when Supabase is unconfigured).
    """
    settings = get_settings()
    rules = CATEGORY_RULES[category]

    content_type = (file.content_type or "").lower()
    if content_type not in rules["mimes"]:
        allowed = ", ".join(sorted(rules["mimes"]))
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid MIME type '{content_type}' for '{category}'. Allowed: {allowed}.",
        )

    safe_name = _safe_filename(file.filename or "upload", rules["exts"])
    data = await file.read()
    size_bytes = len(data)

    if size_bytes == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    max_mb = settings.max_image_size_mb if content_type in IMAGE_MIMES else settings.max_pdf_size_mb
    max_bytes = max_mb * 1024 * 1024
    if size_bytes > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {max_mb} MB for {content_type}.",
        )

    object_path = f"{category}/{safe_name}"
    client = get_supabase_client()

    if client:
        bucket = settings.supabase_storage_bucket
        client.storage.from_(bucket).upload(
            path=object_path,
            file=data,
            file_options={"content-type": content_type, "upsert": "true"},
        )
        public_url = client.storage.from_(bucket).get_public_url(object_path)
        return UploadResultOut(
            category=category,
            filename=safe_name,
            path=object_path,
            url=public_url,
            content_type=content_type,
            size_bytes=size_bytes,
            storage_backend="supabase",
        )

    # Local fallback storage (used until Supabase credentials are configured)
    target_dir = LOCAL_UPLOAD_ROOT / category
    target_dir.mkdir(parents=True, exist_ok=True)
    target_file = target_dir / safe_name
    target_file.write_bytes(data)

    return UploadResultOut(
        category=category,
        filename=safe_name,
        path=object_path,
        url=f"/api/media/{category}/{safe_name}",
        content_type=content_type,
        size_bytes=size_bytes,
        storage_backend="local",
    )


def delete_stored_file(category: UploadCategory, filename: str) -> bool:
    """Delete a file from Supabase Storage or the local fallback directory."""
    safe_name = Path(filename).name
    if safe_name != filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid filename.",
        )

    object_path = f"{category}/{safe_name}"
    settings = get_settings()
    client = get_supabase_client()

    if client:
        client.storage.from_(settings.supabase_storage_bucket).remove([object_path])
        return True

    target_file = LOCAL_UPLOAD_ROOT / category / safe_name
    if target_file.is_file():
        target_file.unlink()
        return True
    return False
