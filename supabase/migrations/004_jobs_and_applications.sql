-- ============================================================
-- Plan Bē CMS - Jobs (Open Roles) & Job Applications
-- Migration: 004_jobs_and_applications.sql
-- ============================================================

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'ARCHITECTURE',
  location text not null default 'COCHIN, KERALA',
  employment_type text not null default 'FULL TIME',
  description text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_jobs_order on public.jobs(display_order);
create index if not exists idx_jobs_active on public.jobs(is_active);

drop trigger if exists jobs_updated_at on public.jobs;
create trigger jobs_updated_at
  before update on public.jobs
  for each row execute function public.handle_updated_at();

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.jobs(id) on delete set null,
  job_title text not null,
  full_name text not null,
  email text not null,
  phone text,
  portfolio_url text,
  cover_letter text,
  cv_url text,
  status text not null default 'new' check (status in ('new', 'reviewed', 'shortlisted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_job_applications_created on public.job_applications(created_at desc);

drop trigger if exists job_applications_updated_at on public.job_applications;
create trigger job_applications_updated_at
  before update on public.job_applications
  for each row execute function public.handle_updated_at();

-- RLS
alter table public.jobs enable row level security;
alter table public.job_applications enable row level security;

drop policy if exists "Public read active jobs" on public.jobs;
create policy "Public read active jobs" on public.jobs
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admin write jobs" on public.jobs;
create policy "Admin write jobs" on public.jobs
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public insert job_applications" on public.job_applications;
create policy "Public insert job_applications" on public.job_applications
  for insert with check (true);

drop policy if exists "Admin read job_applications" on public.job_applications;
create policy "Admin read job_applications" on public.job_applications
  for select using (public.is_admin());

drop policy if exists "Admin update job_applications" on public.job_applications;
create policy "Admin update job_applications" on public.job_applications
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin delete job_applications" on public.job_applications;
create policy "Admin delete job_applications" on public.job_applications
  for delete using (public.is_admin());

-- Grants
grant select on table public.jobs to anon, authenticated;
grant insert, update, delete on table public.jobs to authenticated;
grant insert on table public.job_applications to anon, authenticated;
grant select, update, delete on table public.job_applications to authenticated;
