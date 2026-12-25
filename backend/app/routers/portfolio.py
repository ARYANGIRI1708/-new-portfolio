from typing import List

from fastapi import APIRouter

from ..config import get_settings
from ..schemas import (
    AboutContentOut,
    CertificationOut,
    EducationOut,
    HeroContentOut,
    ProfileOut,
    ProjectOut,
    SiteSettingsOut,
    SkillOut,
    SocialLinkOut,
)
from ..services.storage_service import get_public_asset_url
from ..store import get_singleton, list_records

router = APIRouter(tags=["portfolio-public"])


def _build_profile_response() -> ProfileOut:
    settings = get_settings()
    profile = get_singleton("profiles")
    about = get_singleton("about_content")
    hero = get_singleton("hero_content")
    socials = {row["platform"]: row["url"] for row in list_records("social_links")}

    avatar_url = (
        profile.get("avatar_url")
        or get_public_asset_url(settings.supabase_profile_image_path)
        or "/profile.jpg"
    )
    resume_url = profile.get("resume_url") or get_public_asset_url(settings.supabase_resume_path)

    return ProfileOut(
        id=profile.get("id"),
        full_name=profile.get("full_name", hero.get("headline_name", "Aryan Giri")),
        role_badge=hero.get("role_badge") or profile.get("role_badge", "Aspiring Software Developer"),
        headline_prefix=hero.get("headline_prefix") or profile.get("headline_prefix", "Hi, I'm"),
        headline_degree=hero.get("headline_degree") or profile.get("headline_degree", "B.Tech CSE (AI & ML)"),
        summary=hero.get("summary") or profile.get("summary", ""),
        about_intro=about.get("introduction"),
        about_description=about.get("professional_description"),
        about_summary=about.get("personal_summary"),
        email=profile.get("email"),
        phone=profile.get("phone"),
        avatar_url=avatar_url,
        resume_url=resume_url,
        github_url=socials.get("github") or profile.get("github_url") or "https://github.com/",
        linkedin_url=socials.get("linkedin") or profile.get("linkedin_url") or "https://linkedin.com/",
        leetcode_url=socials.get("leetcode") or profile.get("leetcode_url") or "https://leetcode.com/",
        instagram_url=socials.get("instagram") or profile.get("instagram_url") or "https://instagram.com/",
    )


@router.get("/profile", response_model=ProfileOut)
def get_profile() -> ProfileOut:
    return _build_profile_response()


@router.get("/hero", response_model=HeroContentOut)
def get_hero_content() -> HeroContentOut:
    return HeroContentOut(**get_singleton("hero_content"))


@router.get("/about", response_model=AboutContentOut)
def get_about_content() -> AboutContentOut:
    return AboutContentOut(**get_singleton("about_content"))


@router.get("/education", response_model=List[EducationOut])
def get_education() -> List[EducationOut]:
    return [EducationOut(**row) for row in list_records("education")]


@router.get("/skills", response_model=List[SkillOut])
def get_skills() -> List[SkillOut]:
    return [SkillOut(**row) for row in list_records("skills")]


@router.get("/projects", response_model=List[ProjectOut])
def get_projects() -> List[ProjectOut]:
    return [ProjectOut(**row) for row in list_records("projects")]


@router.get("/certifications", response_model=List[CertificationOut])
def get_certifications() -> List[CertificationOut]:
    return [CertificationOut(**row) for row in list_records("certifications")]


@router.get("/social-links", response_model=List[SocialLinkOut])
def get_social_links() -> List[SocialLinkOut]:
    return [SocialLinkOut(**row) for row in list_records("social_links")]


@router.get("/site-settings", response_model=SiteSettingsOut)
def get_site_settings() -> SiteSettingsOut:
    return SiteSettingsOut(**get_singleton("site_settings"))


@router.get("/portfolio")
def get_full_portfolio() -> dict:
    """Aggregate endpoint returning the entire public portfolio payload."""
    return {
        "profile": _build_profile_response(),
        "hero": get_hero_content(),
        "about": get_about_content(),
        "education": get_education(),
        "skills": get_skills(),
        "projects": get_projects(),
        "certifications": get_certifications(),
        "social_links": get_social_links(),
        "site_settings": get_site_settings(),
    }
