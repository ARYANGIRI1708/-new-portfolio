from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse

from ..schemas import UploadCategory, UploadResultOut
from ..security import require_admin
from ..services.storage_service import (
    LOCAL_UPLOAD_ROOT,
    delete_stored_file,
    validate_and_upload_file,
)

router = APIRouter(tags=["uploads"])


@router.post(
    "/admin/uploads/{category}",
    response_model=UploadResultOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
async def upload_media(category: UploadCategory, file: UploadFile = File(...)) -> UploadResultOut:
    """Upload a profile image, project image, certificate file, or resume PDF."""
    return await validate_and_upload_file(category, file)


@router.delete(
    "/admin/uploads/{category}/{filename}",
    dependencies=[Depends(require_admin)],
)
def remove_media(category: UploadCategory, filename: str) -> dict:
    deleted = delete_stored_file(category, filename)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Stored file not found.")
    return {"deleted": True, "category": category, "filename": filename}


@router.get("/media/{category}/{filename}")
def serve_local_media(category: UploadCategory, filename: str):
    """Serve local fallback uploads when running without live Supabase Storage."""
    safe_name = Path(filename).name
    if safe_name != filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid filename.")
    target = LOCAL_UPLOAD_ROOT / category / safe_name
    if not target.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media file not found.")
    return FileResponse(target)
