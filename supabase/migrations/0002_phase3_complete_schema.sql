-- =============================================================================
-- Migration: 0002_phase3_complete_schema.sql
-- Purpose: Complete Phase 3 portfolio database schema, RLS policies,
--          updated_at triggers, and portfolio-media Supabase Storage bucket.
-- =============================================================================

create extension if not exists pgcrypto;

-- Helper function to keep updated_at current on every update
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles (extended safely if created by 0001)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    role_badge text not null default 'Aspiring Software Developer',
    headline_prefix text not null default 'Hi, I''m',
    headline_degree text not null,
    summary text not null default '',
    avatar_url text default '/profile.jpg',
    resume_url text,
    email text,
    phone text,
    github_url text,
    linkedin_url text,
    leetcode_url text,
    instagram_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists phone text;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
    before update on public.profiles
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. hero_content
-- -----------------------------------------------------------------------------
create table if not exists public.hero_content (
    id uuid primary key default gen_random_uuid(),
    role_badge text not null,
    headline_prefix text not null default 'Hi, I''m',
    headline_name text not null,
    headline_degree text not null,
    summary text not null,
    primary_cta_label text not null default 'Download Resume',
    secondary_cta_label text not null default 'Contact Me',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists trg_hero_content_updated_at on public.hero_content;
create trigger trg_hero_content_updated_at
    before update on public.hero_content
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. about_content
-- -----------------------------------------------------------------------------
create table if not exists public.about_content (
    id uuid primary key default gen_random_uuid(),
    introduction text not null,
    professional_description text not null,
    personal_summary text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists trg_about_content_updated_at on public.about_content;
create trigger trg_about_content_updated_at
    before update on public.about_content
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. education
-- -----------------------------------------------------------------------------
create table if not exists public.education (
    id uuid primary key default gen_random_uuid(),
    degree text not null,
    institution text not null,
    period text,
    summary text,
    display_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.education add column if not exists updated_at timestamptz not null default now();
create index if not exists idx_education_display_order on public.education (display_order asc);

drop trigger if exists trg_education_updated_at on public.education;
create trigger trg_education_updated_at
    before update on public.education
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. skills
-- -----------------------------------------------------------------------------
create table if not exists public.skills (
    id uuid primary key default gen_random_uuid(),
    name text not null unique,
    category text not null default 'Core',
    proficiency integer check (proficiency is null or (proficiency >= 0 and proficiency <= 100)),
    display_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.skills add column if not exists proficiency integer check (proficiency is null or (proficiency >= 0 and proficiency <= 100));
alter table public.skills add column if not exists updated_at timestamptz not null default now();
create index if not exists idx_skills_display_order on public.skills (display_order asc);
create index if not exists idx_skills_category on public.skills (category);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
    before update on public.skills
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. projects
-- -----------------------------------------------------------------------------
create table if not exists public.projects (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text not null,
    tech_stack text[] not null default '{}',
    image_url text,
    repo_url text,
    live_url text,
    featured boolean not null default true,
    display_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.projects add column if not exists image_url text;
alter table public.projects add column if not exists updated_at timestamptz not null default now();
create index if not exists idx_projects_display_order on public.projects (display_order asc);
create index if not exists idx_projects_featured on public.projects (featured) where featured = true;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
    before update on public.projects
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. certifications
-- -----------------------------------------------------------------------------
create table if not exists public.certifications (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    issuer text not null,
    issued_at text,
    credential_url text,
    file_url text,
    display_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.certifications add column if not exists file_url text;
alter table public.certifications add column if not exists updated_at timestamptz not null default now();
create index if not exists idx_certifications_display_order on public.certifications (display_order asc);

drop trigger if exists trg_certifications_updated_at on public.certifications;
create trigger trg_certifications_updated_at
    before update on public.certifications
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. social_links
-- -----------------------------------------------------------------------------
create table if not exists public.social_links (
    id uuid primary key default gen_random_uuid(),
    platform text not null unique,
    label text not null,
    url text not null,
    icon_key text not null,
    display_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_social_links_display_order on public.social_links (display_order asc);

drop trigger if exists trg_social_links_updated_at on public.social_links;
create trigger trg_social_links_updated_at
    before update on public.social_links
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. site_settings
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
    id uuid primary key default gen_random_uuid(),
    site_title text not null default 'Aryan Giri — Software Developer Portfolio',
    default_theme text not null default 'light' check (default_theme in ('light', 'dark')),
    footer_text text not null default 'Built with React, Vite & FastAPI',
    maintenance_mode boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
    before update on public.site_settings
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. contact_messages
-- -----------------------------------------------------------------------------
create table if not exists public.contact_messages (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    email text not null,
    subject text not null,
    message text not null,
    status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
    email_sent boolean not null default false,
    created_at timestamptz not null default now()
);

alter table public.contact_messages add column if not exists status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived'));
create index if not exists idx_contact_messages_created_at on public.contact_messages (created_at desc);
create index if not exists idx_contact_messages_status on public.contact_messages (status);

-- -----------------------------------------------------------------------------
-- 11. notification_settings (Private — Service Role Only)
-- -----------------------------------------------------------------------------
create table if not exists public.notification_settings (
    id uuid primary key default gen_random_uuid(),
    notify_on_contact boolean not null default true,
    recipient_email text,
    from_email text not null default 'onboarding@resend.dev',
    reply_to_sender boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists trg_notification_settings_updated_at on public.notification_settings;
create trigger trg_notification_settings_updated_at
    before update on public.notification_settings
    for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.hero_content enable row level security;
alter table public.about_content enable row level security;
alter table public.education enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.certifications enable row level security;
alter table public.social_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.notification_settings enable row level security;

-- Drop & recreate public read-only policies idempotently
drop policy if exists "Public can read profiles" on public.profiles;
create policy "Public can read profiles" on public.profiles for select to anon, authenticated using (true);

drop policy if exists "Public can read hero_content" on public.hero_content;
create policy "Public can read hero_content" on public.hero_content for select to anon, authenticated using (true);

drop policy if exists "Public can read about_content" on public.about_content;
create policy "Public can read about_content" on public.about_content for select to anon, authenticated using (true);

drop policy if exists "Public can read education" on public.education;
create policy "Public can read education" on public.education for select to anon, authenticated using (true);

drop policy if exists "Public can read skills" on public.skills;
create policy "Public can read skills" on public.skills for select to anon, authenticated using (true);

drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects" on public.projects for select to anon, authenticated using (true);

drop policy if exists "Public can read certifications" on public.certifications;
create policy "Public can read certifications" on public.certifications for select to anon, authenticated using (true);

drop policy if exists "Public can read social_links" on public.social_links;
create policy "Public can read social_links" on public.social_links for select to anon, authenticated using (true);

drop policy if exists "Public can read site_settings" on public.site_settings;
create policy "Public can read site_settings" on public.site_settings for select to anon, authenticated using (true);

-- Note: contact_messages and notification_settings intentionally have NO anon/authenticated
-- policies so they are strictly accessible only via the backend service_role key.

-- -----------------------------------------------------------------------------
-- Supabase Storage: portfolio-media bucket & policies
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'portfolio-media',
    'portfolio-media',
    true,
    10485760, -- 10 MB max per object
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read portfolio-media" on storage.objects;
create policy "Public read portfolio-media"
    on storage.objects for select
    to public
    using (bucket_id = 'portfolio-media');

drop policy if exists "Service role manage portfolio-media" on storage.objects;
create policy "Service role manage portfolio-media"
    on storage.objects for all
    to service_role
    using (bucket_id = 'portfolio-media')
    with check (bucket_id = 'portfolio-media');

-- -----------------------------------------------------------------------------
-- Seed Editable Default Rows (idempotent)
-- -----------------------------------------------------------------------------
insert into public.hero_content (role_badge, headline_prefix, headline_name, headline_degree, summary)
select
    'Aspiring Software Developer',
    'Hi, I''m',
    'Aryan Giri',
    'B.Tech CSE (AI & ML)',
    'Passionate about Software Development, DSA and building innovative solutions.'
where not exists (select 1 from public.hero_content);

insert into public.about_content (introduction, professional_description, personal_summary)
select
    'Hi, I''m Aryan Giri — a B.Tech CSE (AI & ML) student focused on software development and problem solving.',
    'Replace this paragraph with a brief professional description covering your coursework, engineering interests, and the types of software systems you enjoy building.',
    'Replace this personal summary with your learning goals, collaboration style, and what opportunities you are currently seeking.'
where not exists (select 1 from public.about_content);

insert into public.social_links (platform, label, url, icon_key, display_order)
values
    ('github', 'GitHub', 'https://github.com/', 'github', 1),
    ('linkedin', 'LinkedIn', 'https://linkedin.com/', 'linkedin', 2),
    ('leetcode', 'Coding Profile', 'https://leetcode.com/', 'code', 3),
    ('instagram', 'Instagram', 'https://instagram.com/', 'instagram', 4)
on conflict (platform) do nothing;

insert into public.site_settings (site_title, default_theme, footer_text, maintenance_mode)
select
    'Aryan Giri — Software Developer Portfolio',
    'light',
    'Built with React, Vite & FastAPI',
    false
where not exists (select 1 from public.site_settings);

insert into public.notification_settings (notify_on_contact, recipient_email, from_email, reply_to_sender)
select
    true,
    'your.email@example.com',
    'onboarding@resend.dev',
    true
where not exists (select 1 from public.notification_settings);
