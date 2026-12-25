from typing import List, Literal, Optional

from pydantic import BaseModel, EmailStr, Field


# -----------------------------------------------------------------------------
# 1. Profile
# -----------------------------------------------------------------------------
class ProfileOut(BaseModel):
    id: Optional[str] = None
    full_name: str
    role_badge: str
    headline_prefix: str = "Hi, I'm"
    headline_degree: str
    summary: str
    about_intro: Optional[str] = None
    about_description: Optional[str] = None
    about_summary: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: str = "/profile.jpg"
    resume_url: Optional[str] = None
    github_url: str = "https://github.com/"
    linkedin_url: str = "https://linkedin.com/"
    leetcode_url: str = "https://leetcode.com/"
    instagram_url: str = "https://instagram.com/"


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    role_badge: Optional[str] = Field(default=None, min_length=1, max_length=120)
    headline_prefix: Optional[str] = Field(default=None, max_length=60)
    headline_degree: Optional[str] = Field(default=None, max_length=140)
    summary: Optional[str] = Field(default=None, max_length=500)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, max_length=40)
    avatar_url: Optional[str] = Field(default=None, max_length=500)
    resume_url: Optional[str] = Field(default=None, max_length=500)
    github_url: Optional[str] = Field(default=None, max_length=300)
    linkedin_url: Optional[str] = Field(default=None, max_length=300)
    leetcode_url: Optional[str] = Field(default=None, max_length=300)
    instagram_url: Optional[str] = Field(default=None, max_length=300)


# -----------------------------------------------------------------------------
# 2. Hero Content
# -----------------------------------------------------------------------------
class HeroContentOut(BaseModel):
    id: str
    role_badge: str
    headline_prefix: str = "Hi, I'm"
    headline_name: str
    headline_degree: str
    summary: str
    primary_cta_label: str = "Download Resume"
    secondary_cta_label: str = "Contact Me"


class HeroContentUpdate(BaseModel):
    role_badge: Optional[str] = Field(default=None, min_length=1, max_length=120)
    headline_prefix: Optional[str] = Field(default=None, max_length=60)
    headline_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    headline_degree: Optional[str] = Field(default=None, max_length=140)
    summary: Optional[str] = Field(default=None, max_length=500)
    primary_cta_label: Optional[str] = Field(default=None, max_length=60)
    secondary_cta_label: Optional[str] = Field(default=None, max_length=60)


# -----------------------------------------------------------------------------
# 3. About Content
# -----------------------------------------------------------------------------
class AboutContentOut(BaseModel):
    id: str
    introduction: str
    professional_description: str
    personal_summary: str


class AboutContentUpdate(BaseModel):
    introduction: Optional[str] = Field(default=None, min_length=5, max_length=1000)
    professional_description: Optional[str] = Field(default=None, min_length=5, max_length=2000)
    personal_summary: Optional[str] = Field(default=None, min_length=5, max_length=2000)


# -----------------------------------------------------------------------------
# 4. Education
# -----------------------------------------------------------------------------
class EducationBase(BaseModel):
    degree: str = Field(..., min_length=1, max_length=160)
    institution: str = Field(..., min_length=1, max_length=180)
    period: Optional[str] = Field(default=None, max_length=80)
    summary: Optional[str] = Field(default=None, max_length=1000)
    display_order: int = Field(default=0, ge=0)


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    degree: Optional[str] = Field(default=None, min_length=1, max_length=160)
    institution: Optional[str] = Field(default=None, min_length=1, max_length=180)
    period: Optional[str] = Field(default=None, max_length=80)
    summary: Optional[str] = Field(default=None, max_length=1000)
    display_order: Optional[int] = Field(default=None, ge=0)


class EducationOut(EducationBase):
    id: str


# -----------------------------------------------------------------------------
# 5. Skills
# -----------------------------------------------------------------------------
class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    category: str = Field(default="Core", min_length=1, max_length=80)
    proficiency: Optional[int] = Field(default=None, ge=0, le=100)
    display_order: int = Field(default=0, ge=0)


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    category: Optional[str] = Field(default=None, min_length=1, max_length=80)
    proficiency: Optional[int] = Field(default=None, ge=0, le=100)
    display_order: Optional[int] = Field(default=None, ge=0)


class SkillOut(SkillBase):
    id: str


# -----------------------------------------------------------------------------
# 6. Projects
# -----------------------------------------------------------------------------
class ProjectBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    description: str = Field(..., min_length=5, max_length=2000)
    tech_stack: List[str] = Field(default_factory=list)
    image_url: Optional[str] = Field(default=None, max_length=500)
    repo_url: Optional[str] = Field(default=None, max_length=500)
    live_url: Optional[str] = Field(default=None, max_length=500)
    featured: bool = True
    display_order: int = Field(default=0, ge=0)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    description: Optional[str] = Field(default=None, min_length=5, max_length=2000)
    tech_stack: Optional[List[str]] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    repo_url: Optional[str] = Field(default=None, max_length=500)
    live_url: Optional[str] = Field(default=None, max_length=500)
    featured: Optional[bool] = None
    display_order: Optional[int] = Field(default=None, ge=0)


class ProjectOut(ProjectBase):
    id: str


# -----------------------------------------------------------------------------
# 7. Certifications
# -----------------------------------------------------------------------------
class CertificationBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    issuer: str = Field(..., min_length=1, max_length=160)
    issued_at: Optional[str] = Field(default=None, max_length=80)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    file_url: Optional[str] = Field(default=None, max_length=500)
    display_order: int = Field(default=0, ge=0)


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    issuer: Optional[str] = Field(default=None, min_length=1, max_length=160)
    issued_at: Optional[str] = Field(default=None, max_length=80)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    file_url: Optional[str] = Field(default=None, max_length=500)
    display_order: Optional[int] = Field(default=None, ge=0)


class CertificationOut(CertificationBase):
    id: str


# -----------------------------------------------------------------------------
# 8. Social Links
# -----------------------------------------------------------------------------
class SocialLinkBase(BaseModel):
    platform: str = Field(..., min_length=1, max_length=60)
    label: str = Field(..., min_length=1, max_length=80)
    url: str = Field(..., min_length=1, max_length=400)
    icon_key: str = Field(..., min_length=1, max_length=40)
    display_order: int = Field(default=0, ge=0)


class SocialLinkCreate(SocialLinkBase):
    pass


class SocialLinkUpdate(BaseModel):
    platform: Optional[str] = Field(default=None, min_length=1, max_length=60)
    label: Optional[str] = Field(default=None, min_length=1, max_length=80)
    url: Optional[str] = Field(default=None, min_length=1, max_length=400)
    icon_key: Optional[str] = Field(default=None, min_length=1, max_length=40)
    display_order: Optional[int] = Field(default=None, ge=0)


class SocialLinkOut(SocialLinkBase):
    id: str


# -----------------------------------------------------------------------------
# 9. Site Settings
# -----------------------------------------------------------------------------
class SiteSettingsOut(BaseModel):
    id: str
    site_title: str
    default_theme: Literal["light", "dark"] = "light"
    footer_text: str
    maintenance_mode: bool = False


class SiteSettingsUpdate(BaseModel):
    site_title: Optional[str] = Field(default=None, min_length=1, max_length=160)
    default_theme: Optional[Literal["light", "dark"]] = None
    footer_text: Optional[str] = Field(default=None, max_length=240)
    maintenance_mode: Optional[bool] = None


# -----------------------------------------------------------------------------
# 10. Contact Messages
# -----------------------------------------------------------------------------
ContactStatus = Literal["new", "read", "replied", "archived"]


class ContactMessageIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=2, max_length=160)
    message: str = Field(..., min_length=10, max_length=4000)


class ContactMessageRecord(BaseModel):
    id: str
    name: str
    email: EmailStr
    subject: str
    message: str
    status: ContactStatus = "new"
    email_sent: bool = False
    created_at: str


class ContactStatusUpdate(BaseModel):
    status: ContactStatus


class ContactMessageOut(BaseModel):
    id: Optional[str] = None
    status: str
    message: str
    email_sent: bool = False
    notification_status: Optional[str] = None
    provider_id: Optional[str] = None
    notification_error: Optional[str] = None


class TestEmailIn(BaseModel):
    recipient_email: Optional[EmailStr] = None


class TestEmailOut(BaseModel):
    sent: bool
    status: str
    provider_id: Optional[str] = None
    error: Optional[str] = None
    recipient: Optional[str] = None
    from_email: Optional[str] = None


# -----------------------------------------------------------------------------
# 11. Notification Settings
# -----------------------------------------------------------------------------
class NotificationSettingsOut(BaseModel):
    id: str
    notify_on_contact: bool = True
    recipient_email: Optional[EmailStr] = None
    from_email: str = "onboarding@resend.dev"
    reply_to_sender: bool = True


class NotificationSettingsUpdate(BaseModel):
    notify_on_contact: Optional[bool] = None
    recipient_email: Optional[EmailStr] = None
    from_email: Optional[str] = Field(default=None, max_length=160)
    reply_to_sender: Optional[bool] = None


# -----------------------------------------------------------------------------
# Storage Upload Response
# -----------------------------------------------------------------------------
UploadCategory = Literal["profiles", "projects", "certificates", "resumes"]


class UploadResultOut(BaseModel):
    category: UploadCategory
    filename: str
    path: str
    url: str
    content_type: str
    size_bytes: int
    storage_backend: Literal["supabase", "local"]
