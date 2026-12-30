-- ============================================================
-- Plan Bē CMS - FAQs Table
-- Migration: 005_faqs.sql
-- ============================================================

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_faqs_order on public.faqs(display_order);
create index if not exists idx_faqs_active on public.faqs(is_active);

drop trigger if exists faqs_updated_at on public.faqs;
create trigger faqs_updated_at
  before update on public.faqs
  for each row execute function public.handle_updated_at();

alter table public.faqs enable row level security;

drop policy if exists "Public read active faqs" on public.faqs;
create policy "Public read active faqs" on public.faqs
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admin write faqs" on public.faqs;
create policy "Admin write faqs" on public.faqs
  for all using (public.is_admin()) with check (public.is_admin());

grant select on table public.faqs to anon, authenticated;
grant insert, update, delete on table public.faqs to authenticated;
