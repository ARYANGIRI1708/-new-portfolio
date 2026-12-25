-- =============================================================================
-- Migration: 0001_initial_schema.sql
-- Purpose: Initial portfolio schema for Supabase PostgreSQL & Storage
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Profile
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    role_badge text not null,
    headline_prefix text not null default 'Hi, I''m',
    headline_degree text not null,
    summary text not null,
    avatar_url text,
    resume_url text,
    github_url text,
    linkedin_url text,
    leetcode_url text,
    instagram_url text,
    email text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Education
-- -----------------------------------------------------------------------------
create table if not exists public.education (
    id uuid primary key default gen_random_uuid(),
    degree text not null,
    institution text not null,
    period text,
    summary text,
    display_order integer not null default 0,
    created_at timestamptz not null default now()
);

create index if not exists idx_education_display_order
    on public.education (display_order asc);

-- -----------------------------------------------------------------------------
-- 3. Skills
-- -----------------------------------------------------------------------------
create table if not exists public.skills (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    category text not null default 'Core',
    display_order integer not null default 0,
    created_at timestamptz not null default now()
);

create index if not exists idx_skills_display_order
    on public.skills (display_order asc);

-- -----------------------------------------------------------------------------
-- 4. Certifications
-- -----------------------------------------------------------------------------
create table if not exists public.certifications (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    issuer text not null,
    issued_at text,
    credential_url text,
    display_order integer not null default 0,
    created_at timestamptz not null default now()
);

create index if not exists idx_certifications_display_order
    on public.certifications (display_order asc);

-- -----------------------------------------------------------------------------
-- 5. Projects
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text not null,
    tech_stack text[] not null default '{}',
    repo_url text,
    live_url text,
    featured boolean not null default true,
    display_order integer not null default 0,
    created_at timestamptz not null default now()
);

create index if not exists idx_projects_display_order
    on public.projects (display_order asc);

create index if not exists idx_projects_featured
    on public.projects (featured)
    where featured = true;

-- -----------------------------------------------------------------------------
-- 6. Contact Messages (Persisted before/alongside Resend delivery)
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    email text not null,
    subject text not null,
    message text not null,
    email_sent boolean not null default false,
    created_at timestamptz not null default now()
);

create index if not exists idx_contact_messages_created_at
    on public.contact_messages (created_at desc);

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.education enable row level security;
alter table public.skills enable row level security;
alter table public.certifications enable row level security;
alter table public.projects enable row level security;
alter table public.contact_messages enable row level security;

-- Public read-only access for portfolio showcase tables
create policy "Public can read profiles"
    on public.profiles for select
    to anon, authenticated
    using (true);

create policy "Public can read education"
    on public.education for select
    to anon, authenticated
    using (true);

create policy "Public can read skills"
    on public.skills for select
    to anon, authenticated
    using (true);

create policy "Public can read certifications"
    on public.certifications for select
    to anon, authenticated
    using (true);

create policy "Public can read projects"
    on public.projects for select
    to anon, authenticated
    using (true);

-- Contact messages are written/read only by the backend service role
-- (no direct anon select/insert policy to prevent spam/data leakage)

-- -----------------------------------------------------------------------------
-- Seed Initial Portfolio Data
-- -----------------------------------------------------------------------------
insert into public.profiles (
    full_name,
    role_badge,
    headline_prefix,
    headline_degree,
    summary,
    avatar_url,
    github_url,
    linkedin_url,
    leetcode_url,
    instagram_url
)
values (
    'Aryan Giri',
    'Aspiring Software Developer',
    'Hi, I''m',
    'B.Tech CSE (AI & ML)',
    'Passionate about Software Development, DSA and building innovative solutions.',
    '/profile.png',
    'https://github.com/',
    'https://linkedin.com/',
    'https://leetcode.com/',
    'https://instagram.com/'
)
on conflict do nothing;

insert into public.education (degree, institution, period, summary, display_order)
values (
    'B.Tech CSE (AI & ML)',
    'Bansal Institute',
    '2022 – 2026',
    'B.Tech CSE (AI & ML) from Bansal Institute',
    1
)
on conflict do nothing;

insert into public.skills (name, category, display_order)
values
    ('C++', 'Languages', 1),
    ('Python', 'Languages', 2),
    ('DSA', 'Core', 3),
    ('React', 'Frontend', 4),
    ('FastAPI', 'Backend', 5),
    ('PostgreSQL', 'Database', 6)
on conflict (name) do nothing;

insert into public.certifications (title, issuer, display_order)
values
    ('CS50P', 'Harvard University', 1),
    ('Python Basics', 'Online Certification', 2),
    ('Workshops', 'Technical Training', 3)
on conflict do nothing;

insert into public.projects (title, description, tech_stack, featured, display_order)
values
    (
        'Restaurant Billing System',
        'Automated billing and order management application for restaurants.',
        array['Python', 'SQL'],
        true,
        1
    ),
    (
        'Attendance Tracker',
        'Clean student attendance tracking and reporting utility.',
        array['Python', 'FastAPI', 'React'],
        true,
        2
    )
on conflict do nothing;
