from fastapi import APIRouter, Depends, HTTPException, status

from ..schemas import (
    AboutContentOut,
    AboutContentUpdate,
    CertificationCreate,
    CertificationOut,
    CertificationUpdate,
    EducationCreate,
    EducationOut,
    EducationUpdate,
    HeroContentOut,
    HeroContentUpdate,
    NotificationSettingsOut,
    NotificationSettingsUpdate,
    ProfileUpdate,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    SiteSettingsOut,
    SiteSettingsUpdate,
    SkillCreate,
    SkillOut,
    SkillUpdate,
    SocialLinkCreate,
    SocialLinkOut,
    SocialLinkUpdate,
)
from ..security import require_admin
from ..store import create_record, delete_record, get_singleton, update_record, update_singleton

router = APIRouter(
    prefix="/admin",
    tags=["admin-crud"],
    dependencies=[Depends(require_admin)],
)


# -----------------------------------------------------------------------------
# Singleton Content Endpoints
# -----------------------------------------------------------------------------
@router.put("/profile")
def update_profile(payload: ProfileUpdate) -> dict:
    return update_singleton("profiles", payload.model_dump(exclude_unset=True))


@router.put("/hero", response_model=HeroContentOut)
def update_hero(payload: HeroContentUpdate) -> HeroContentOut:
    return HeroContentOut(**update_singleton("hero_content", payload.model_dump(exclude_unset=True)))


@router.put("/about", response_model=AboutContentOut)
def update_about(payload: AboutContentUpdate) -> AboutContentOut:
    return AboutContentOut(**update_singleton("about_content", payload.model_dump(exclude_unset=True)))


@router.put("/site-settings", response_model=SiteSettingsOut)
def update_site_settings(payload: SiteSettingsUpdate) -> SiteSettingsOut:
    return SiteSettingsOut(**update_singleton("site_settings", payload.model_dump(exclude_unset=True)))


@router.get("/notification-settings", response_model=NotificationSettingsOut)
def get_notification_settings() -> NotificationSettingsOut:
    return NotificationSettingsOut(**get_singleton("notification_settings"))


@router.put("/notification-settings", response_model=NotificationSettingsOut)
def update_notification_settings(payload: NotificationSettingsUpdate) -> NotificationSettingsOut:
    return NotificationSettingsOut(
        **update_singleton("notification_settings", payload.model_dump(exclude_unset=True))
    )


# -----------------------------------------------------------------------------
# Education CRUD
# -----------------------------------------------------------------------------
@router.post("/education", response_model=EducationOut, status_code=status.HTTP_201_CREATED)
def create_education(payload: EducationCreate) -> EducationOut:
    return EducationOut(**create_record("education", payload.model_dump()))


@router.put("/education/{item_id}", response_model=EducationOut)
def update_education(item_id: str, payload: EducationUpdate) -> EducationOut:
    updated = update_record("education", item_id, payload.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found.")
    return EducationOut(**updated)


@router.delete("/education/{item_id}")
def delete_education(item_id: str) -> dict:
    if not delete_record("education", item_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found.")
    return {"deleted": True, "id": item_id}


# -----------------------------------------------------------------------------
# Skills CRUD
# -----------------------------------------------------------------------------
@router.post("/skills", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
def create_skill(payload: SkillCreate) -> SkillOut:
    return SkillOut(**create_record("skills", payload.model_dump()))


@router.put("/skills/{item_id}", response_model=SkillOut)
def update_skill(item_id: str, payload: SkillUpdate) -> SkillOut:
    updated = update_record("skills", item_id, payload.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill record not found.")
    return SkillOut(**updated)


@router.delete("/skills/{item_id}")
def delete_skill(item_id: str) -> dict:
    if not delete_record("skills", item_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill record not found.")
    return {"deleted": True, "id": item_id}


# -----------------------------------------------------------------------------
# Projects CRUD
# -----------------------------------------------------------------------------
@router.post("/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate) -> ProjectOut:
    return ProjectOut(**create_record("projects", payload.model_dump()))


@router.put("/projects/{item_id}", response_model=ProjectOut)
def update_project(item_id: str, payload: ProjectUpdate) -> ProjectOut:
    updated = update_record("projects", item_id, payload.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project record not found.")
    return ProjectOut(**updated)


@router.delete("/projects/{item_id}")
def delete_project(item_id: str) -> dict:
    if not delete_record("projects", item_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project record not found.")
    return {"deleted": True, "id": item_id}


# -----------------------------------------------------------------------------
# Certifications CRUD
# -----------------------------------------------------------------------------
@router.post("/certifications", response_model=CertificationOut, status_code=status.HTTP_201_CREATED)
def create_certification(payload: CertificationCreate) -> CertificationOut:
    return CertificationOut(**create_record("certifications", payload.model_dump()))


@router.put("/certifications/{item_id}", response_model=CertificationOut)
def update_certification(item_id: str, payload: CertificationUpdate) -> CertificationOut:
    updated = update_record("certifications", item_id, payload.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification record not found.")
    return CertificationOut(**updated)


@router.delete("/certifications/{item_id}")
def delete_certification(item_id: str) -> dict:
    if not delete_record("certifications", item_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Certification record not found.")
    return {"deleted": True, "id": item_id}


# -----------------------------------------------------------------------------
# Social Links CRUD
# -----------------------------------------------------------------------------
@router.post("/social-links", response_model=SocialLinkOut, status_code=status.HTTP_201_CREATED)
def create_social_link(payload: SocialLinkCreate) -> SocialLinkOut:
    return SocialLinkOut(**create_record("social_links", payload.model_dump()))


@router.put("/social-links/{item_id}", response_model=SocialLinkOut)
def update_social_link(item_id: str, payload: SocialLinkUpdate) -> SocialLinkOut:
    updated = update_record("social_links", item_id, payload.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Social link record not found.")
    return SocialLinkOut(**updated)


@router.delete("/social-links/{item_id}")
def delete_social_link(item_id: str) -> dict:
    if not delete_record("social_links", item_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Social link record not found.")
    return {"deleted": True, "id": item_id}
