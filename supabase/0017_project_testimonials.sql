-- Testimonials on each project (Studio → Projects → open a project → Testimonials).
-- Run once in Supabase → SQL Editor. Safe to run again.
alter table public.studio_projects
  add column if not exists testimonials jsonb not null default '[]'::jsonb;
