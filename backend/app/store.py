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
            "role_badge": "Aspiring AI/ML Engineer",
            "headline_prefix": "Hi, I'm",
            "headline_degree": "B.Tech CSE (AI & ML)",
            "summary": "Second-year B.Tech CSE (AI & ML) student at Bansal Institute of Science and Technology, Bhopal. Interested in Artificial Intelligence, Machine Learning, Programming, and Software Development.",
            "about_intro": "Hi, I'm Aryan Giri — an Aspiring AI/ML Engineer based in Bhopal, Madhya Pradesh, India. I am currently pursuing my B.Tech in Computer Science and Engineering (Artificial Intelligence & Machine Learning) at Bansal Institute of Science and Technology, Bhopal (2025–2029, Second Year, CGPA: 8.3).",
            "about_description": "My technical skills include C++, Python, Data Structures and Algorithms, Object-Oriented Programming, and FastAPI, along with tools such as Visual Studio Code, Git, and GitHub. I have also participated in hackathons in 2025 and 2026.",
            "about_summary": "Strengths: Problem Solving, Logical Thinking, Continuous Learning. Interests: Artificial Intelligence, Machine Learning, Programming, and Software Development.",
            "email": "giriaryan94@gmail.com",
            "phone": None,
            "avatar_url": "",
            "resume_url": None,
            "github_url": "https://github.com/aryangiri1005",
            "linkedin_url": "https://www.linkedin.com/in/aryan-giri-322980384",
            "leetcode_url": "",
            "instagram_url": "",
        }
    ],
    "hero_content": [
        {
            "id": "hero-1",
            "role_badge": "Aspiring AI/ML Engineer",
            "headline_prefix": "Hi, I'm",
            "headline_name": "Aryan Giri",
            "headline_degree": "B.Tech CSE (AI & ML)",
            "summary": "Second-year B.Tech CSE (AI & ML) student at Bansal Institute of Science and Technology, Bhopal. Interested in Artificial Intelligence, Machine Learning, Programming, and Software Development.",
            "primary_cta_label": "Download Resume",
            "secondary_cta_label": "Contact Me",
        }
    ],
    "about_content": [
        {
            "id": "about-1",
            "introduction": "Hi, I'm Aryan Giri — an Aspiring AI/ML Engineer based in Bhopal, Madhya Pradesh, India. I am currently pursuing my B.Tech in Computer Science and Engineering (Artificial Intelligence & Machine Learning) at Bansal Institute of Science and Technology, Bhopal (2025–2029, Second Year, CGPA: 8.3).",
            "professional_description": "My technical skills include C++, Python, Data Structures and Algorithms, Object-Oriented Programming, and FastAPI, along with tools such as Visual Studio Code, Git, and GitHub. I have also participated in hackathons in 2025 and 2026.",
            "personal_summary": "Strengths: Problem Solving, Logical Thinking, Continuous Learning. Interests: Artificial Intelligence, Machine Learning, Programming, and Software Development.",
        }
    ],
    "education": [
        {
            "id": "edu-1",
            "degree": "B.Tech in Computer Science and Engineering (AI & ML)",
            "institution": "Bansal Institute of Science and Technology, Bhopal",
            "period": "2025–2029",
            "summary": "Current Year: Second Year | CGPA: 8.3",
            "display_order": 1,
        },
        {
            "id": "edu-2",
            "degree": "Class 12th (Higher Secondary)",
            "institution": "School Education",
            "period": None,
            "summary": "Percentage: 85.4%",
            "display_order": 2,
        },
        {
            "id": "edu-3",
            "degree": "Class 10th (Secondary)",
            "institution": "School Education",
            "period": None,
            "summary": "Percentage: 87.4%",
            "display_order": 3,
        },
    ],
    "skills": [
        {"id": "skill-1", "name": "C++", "category": "Technical Skills", "proficiency": None, "display_order": 1},
        {"id": "skill-2", "name": "Python", "category": "Technical Skills", "proficiency": None, "display_order": 2},
        {"id": "skill-3", "name": "Data Structures and Algorithms", "category": "Technical Skills", "proficiency": None, "display_order": 3},
        {"id": "skill-4", "name": "Object-Oriented Programming", "category": "Technical Skills", "proficiency": None, "display_order": 4},
        {"id": "skill-5", "name": "FastAPI", "category": "Technical Skills", "proficiency": None, "display_order": 5},
        {"id": "skill-6", "name": "Visual Studio Code", "category": "Tools", "proficiency": None, "display_order": 6},
        {"id": "skill-7", "name": "Git", "category": "Tools", "proficiency": None, "display_order": 7},
        {"id": "skill-8", "name": "GitHub", "category": "Tools", "proficiency": None, "display_order": 8},
        {"id": "skill-9", "name": "Problem Solving", "category": "Strengths", "proficiency": None, "display_order": 9},
        {"id": "skill-10", "name": "Logical Thinking", "category": "Strengths", "proficiency": None, "display_order": 10},
        {"id": "skill-11", "name": "Continuous Learning", "category": "Strengths", "proficiency": None, "display_order": 11},
        {"id": "skill-12", "name": "Artificial Intelligence", "category": "Interests", "proficiency": None, "display_order": 12},
        {"id": "skill-13", "name": "Machine Learning", "category": "Interests", "proficiency": None, "display_order": 13},
        {"id": "skill-14", "name": "Programming", "category": "Interests", "proficiency": None, "display_order": 14},
        {"id": "skill-15", "name": "Software Development", "category": "Interests", "proficiency": None, "display_order": 15},
    ],
    "projects": [],
    "certifications": [
        {
            "id": "cert-1",
            "title": "CS50P — Introduction to Programming with Python",
            "issuer": "Harvard University",
            "issued_at": "2026",
            "credential_url": None,
            "file_url": None,
            "display_order": 1,
        },
        {
            "id": "cert-2",
            "title": "Augmented Reality Workshop",
            "issuer": "Arexa & Bharat XR, powered by Snap AR",
            "issued_at": "2025",
            "credential_url": None,
            "file_url": None,
            "display_order": 2,
        },
        {
            "id": "cert-3",
            "title": "C Programming Course for Beginners",
            "issuer": "ScholarHat",
            "issued_at": "2025",
            "credential_url": None,
            "file_url": None,
            "display_order": 3,
        },
        {
            "id": "cert-4",
            "title": "Hackathon Participation",
            "issuer": "Achievement",
            "issued_at": "2026",
            "credential_url": None,
            "file_url": None,
            "display_order": 4,
        },
        {
            "id": "cert-5",
            "title": "Hackathon Participation",
            "issuer": "Achievement",
            "issued_at": "2025",
            "credential_url": None,
            "file_url": None,
            "display_order": 5,
        },
    ],
    "social_links": [
        {"id": "social-1", "platform": "github", "label": "GitHub", "url": "https://github.com/aryangiri1005", "icon_key": "github", "display_order": 1},
        {"id": "social-2", "platform": "linkedin", "label": "LinkedIn", "url": "https://www.linkedin.com/in/aryan-giri-322980384", "icon_key": "linkedin", "display_order": 2},
    ],
    "site_settings": [
        {
            "id": "settings-1",
            "site_title": "Aryan Giri — Aspiring AI/ML Engineer Portfolio",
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
            "recipient_email": "giriaryan94@gmail.com",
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
