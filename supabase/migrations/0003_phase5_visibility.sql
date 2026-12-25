-- =============================================================================
-- Migration: 0003_phase5_visibility.sql (Optional Phase 5 enhancement)
-- Adds section visibility & publish/unpublish columns safely
-- =============================================================================

alter table public.site_settings
    add column if not exists section_visibility jsonb not null default
        '{"about": true, "education": true, "skills": true, "projects": true, "certifications": true, "contact": true}'::jsonb;

alter table public.projects
    add column if not exists is_published boolean not null default true;

alter table public.certifications
    add column if not exists is_published boolean not null default true;

alter table public.education
    add column if not exists is_published boolean not null default true;
