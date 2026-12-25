from copy import deepcopy
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from uuid import uuid4

from .database import get_supabase_client

# =============================================================================
# Local In-Memory Fallback Seed (used ONLY when Supabase env vars are unset)
# =============================================================================
_FALLBACK_STATE: Dict[str, Any] = {
    "profiles": [
        {
            "id": "profile-1",
            "full_name": "Aryan Giri",
            "role_badge": "Aspiring Software Developer",
            "headline_prefix": "Hi, I'm",
            "headline_degree": "B.Tech CSE (AI & ML)",
            "summary": "Passionate about Software Development, DSA and building innovative solutions.",
            "about_intro": "Hi, I'm Aryan Giri — a B.Tech CSE (AI & ML) student focused on software development and problem solving.",
            "about_description": "Replace this paragraph with a brief professional description covering your coursework, engineering interests, and the types of software systems you enjoy building.",
            "about_summary": "Replace this personal summary with your learning goals, collaboration style, and what opportunities you are currently seeking.",
            "email": "your.email@example.com",
            "phone": "+91 XXXXX XXXXX",
            "avatar_url": "/profile.jpg",
            "resume_url": None,
            "github_url": "https://github.com/",
            "linkedin_url": "https://linkedin.com/",
            "leetcode_url": "https://leetcode.com/",
            "instagram_url": "https://instagram.com/",
        }
    ],
    "hero_content": [
        {
            "id": "hero-1",
            "role_badge": "Aspiring Software Developer",
            "headline_prefix": "Hi, I'm",
            "headline_name": "Aryan Giri",
            "headline_degree": "B.Tech CSE (AI & ML)",
            "summary": "Passionate about Software Development, DSA and building innovative solutions.",
            "primary_cta_label": "Download Resume",
            "secondary_cta_label": "Contact Me",
        }
    ],
    "about_content": [
        {
            "id": "about-1",
            "introduction": "Hi, I'm Aryan Giri — a B.Tech CSE (AI & ML) student focused on software development and problem solving.",
            "professional_description": "Replace this paragraph with a brief professional description covering your coursework, engineering interests, and the types of software systems you enjoy building.",
            "personal_summary": "Replace this personal summary with your learning goals, collaboration style, and what opportunities you are currently seeking.",
        }
    ],
    "education": [
        {
            "id": "edu-1",
            "degree": "B.Tech CSE (AI & ML)",
            "institution": "Bansal Institute",
            "period": "YYYY – YYYY (Editable)",
            "summary": "Replace with key coursework, focus areas, or academic notes.",
            "display_order": 1,
        },
        {
            "id": "edu-2",
            "degree": "Higher Secondary (Class XII)",
            "institution": "School Name (Placeholder)",
            "period": "YYYY – YYYY (Editable)",
            "summary": "Replace with your board, stream, or relevant academic details.",
            "display_order": 2,
        },
    ],
    "skills": [
        {"id": "skill-1", "name": "C++", "category": "Languages", "proficiency": 80, "display_order": 1},
        {"id": "skill-2", "name": "Python", "category": "Languages", "proficiency": 85, "display_order": 2},
        {"id": "skill-3", "name": "JavaScript", "category": "Languages", "proficiency": 70, "display_order": 3},
        {"id": "skill-4", "name": "DSA", "category": "Core Concepts", "proficiency": 78, "display_order": 4},
        {"id": "skill-5", "name": "OOP", "category": "Core Concepts", "proficiency": 75, "display_order": 5},
        {"id": "skill-6", "name": "DBMS", "category": "Core Concepts", "proficiency": 70, "display_order": 6},
        {"id": "skill-7", "name": "React", "category": "Web & Backend", "proficiency": 75, "display_order": 7},
        {"id": "skill-8", "name": "FastAPI", "category": "Web & Backend", "proficiency": 72, "display_order": 8},
        {"id": "skill-9", "name": "PostgreSQL", "category": "Web & Backend", "proficiency": 68, "display_order": 9},
    ],
    "projects": [
        {
            "id": "proj-1",
            "title": "Restaurant Billing System",
            "description": "Placeholder description: Automated billing and order management application for restaurants.",
            "tech_stack": ["Python", "SQL"],
            "image_url": None,
            "repo_url": "https://github.com/",
            "live_url": "https://example.com/",
            "featured": True,
            "display_order": 1,
        },
        {
            "id": "proj-2",
            "title": "Attendance Tracker",
            "description": "Placeholder description: Clean student attendance tracking and reporting utility.",
            "tech_stack": ["Python", "FastAPI", "React"],
            "image_url": None,
            "repo_url": "https://github.com/",
            "live_url": "https://example.com/",
            "featured": True,
            "display_order": 2,
        },
    ],
    "certifications": [
        {
            "id": "cert-1",
            "title": "CS50P",
            "issuer": "Harvard University",
            "issued_at": "Date (Editable)",
            "credential_url": "https://example.com/certificate-cs50p",
            "file_url": None,
            "display_order": 1,
        },
        {
            "id": "cert-2",
            "title": "Python Basics",
            "issuer": "Issuer Name (Placeholder)",
            "issued_at": "Date (Editable)",
            "credential_url": "https://example.com/certificate-python",
            "file_url": None,
            "display_order": 2,
        },
        {
            "id": "cert-3",
            "title": "Workshops",
            "issuer": "Organizer Name (Placeholder)",
            "issued_at": "Date (Editable)",
            "credential_url": "https://example.com/certificate-workshop",
            "file_url": None,
            "display_order": 3,
        },
    ],
    "social_links": [
        {"id": "social-1", "platform": "github", "label": "GitHub", "url": "https://github.com/", "icon_key": "github", "display_order": 1},
        {"id": "social-2", "platform": "linkedin", "label": "LinkedIn", "url": "https://linkedin.com/", "icon_key": "linkedin", "display_order": 2},
        {"id": "social-3", "platform": "leetcode", "label": "Coding Profile", "url": "https://leetcode.com/", "icon_key": "code", "display_order": 3},
        {"id": "social-4", "platform": "instagram", "label": "Instagram", "url": "https://instagram.com/", "icon_key": "instagram", "display_order": 4},
    ],
    "site_settings": [
        {
            "id": "settings-1",
            "site_title": "Aryan Giri — Software Developer Portfolio",
            "default_theme": "light",
            "footer_text": "Built with React, Vite & FastAPI",
            "maintenance_mode": False,
        }
    ],
    "contact_messages": [],
    "notification_settings": [
        {
            "id": "notif-1",
            "notify_on_contact": True,
            "recipient_email": "your.email@example.com",
            "from_email": "onboarding@resend.dev",
            "reply_to_sender": True,
        }
    ],
}


def list_records(table: str, order_by: Optional[str] = "display_order", desc: bool = False) -> List[Dict[str, Any]]:
    client = get_supabase_client()
    if client:
        query = client.table(table).select("*")
        if order_by:
            query = query.order(order_by, desc=desc)
        res = query.execute()
        return list(res.data or [])

    rows = [deepcopy(r) for r in _FALLBACK_STATE.get(table, [])]
    if order_by:
        rows.sort(key=lambda r: (r.get(order_by) is None, r.get(order_by, 0)), reverse=desc)
    return rows


def get_singleton(table: str) -> Dict[str, Any]:
    rows = list_records(table, order_by=None)
    if rows:
        return rows[0]
    # Return schema-valid empty/default placeholder when a live Supabase singleton
    # table has not yet been seeded, without crashing the API or writing unprompted data.
    defaults = _FALLBACK_STATE.get(table)
    if defaults:
        row = deepcopy(defaults[0])
        row["_is_seeded_default"] = True
        return row
    raise KeyError(f"No record found in table '{table}'")


def update_singleton(table: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    clean = {k: v for k, v in payload.items() if v is not None}
    current = get_singleton(table)
    if not clean:
        return current

    client = get_supabase_client()
    if client:
        if current.get("_is_seeded_default"):
            # First-time save into an empty Supabase singleton table: INSERT cleanly.
            base = {k: v for k, v in current.items() if k not in ("id", "_is_seeded_default", "about_intro", "about_description", "about_summary")}
            to_insert = {**base, **clean}
            res = client.table(table).insert(to_insert).execute()
            if res.data:
                return res.data[0]
            return to_insert
        res = client.table(table).update(clean).eq("id", current["id"]).execute()
        if res.data:
            return res.data[0]
        return {**current, **clean}

    rows = _FALLBACK_STATE[table]
    rows[0].update(clean)
    return deepcopy(rows[0])


def create_record(table: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    client = get_supabase_client()
    if client:
        res = client.table(table).insert(payload).execute()
        return res.data[0]

    record = {**deepcopy(payload), "id": str(uuid4())}
    if table == "contact_messages":
        record["created_at"] = datetime.now(timezone.utc).isoformat()
        record.setdefault("status", "new")
    _FALLBACK_STATE.setdefault(table, []).append(record)
    return deepcopy(record)


def update_record(table: str, record_id: str, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    clean = {k: v for k, v in payload.items() if v is not None}
    client = get_supabase_client()
    if client:
        if not clean:
            existing = client.table(table).select("*").eq("id", record_id).limit(1).execute()
            return existing.data[0] if existing.data else None
        res = client.table(table).update(clean).eq("id", record_id).execute()
        return res.data[0] if res.data else None

    for row in _FALLBACK_STATE.get(table, []):
        if row["id"] == record_id:
            row.update(clean)
            return deepcopy(row)
    return None


def delete_record(table: str, record_id: str) -> bool:
    client = get_supabase_client()
    if client:
        res = client.table(table).delete().eq("id", record_id).execute()
        return bool(res.data)

    rows = _FALLBACK_STATE.get(table, [])
    before = len(rows)
    _FALLBACK_STATE[table] = [r for r in rows if r["id"] != record_id]
    return len(_FALLBACK_STATE[table]) < before
