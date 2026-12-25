-- ============================================================
-- Plan Bē CMS - Client Reviews / Testimonials Table
-- Migration: 002_client_reviews.sql
-- ============================================================

create table if not exists public.client_reviews (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  role text not null,
  review text not null,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_reviews_order on public.client_reviews(display_order);
create index if not exists idx_client_reviews_active on public.client_reviews(is_active);

drop trigger if exists client_reviews_updated_at on public.client_reviews;
create trigger client_reviews_updated_at
  before update on public.client_reviews
  for each row execute function public.handle_updated_at();

alter table public.client_reviews enable row level security;

drop policy if exists "Public read active client_reviews" on public.client_reviews;
create policy "Public read active client_reviews" on public.client_reviews
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admin write client_reviews" on public.client_reviews;
create policy "Admin write client_reviews" on public.client_reviews
  for all using (public.is_admin()) with check (public.is_admin());

grant select on table public.client_reviews to anon, authenticated;
grant insert, update, delete on table public.client_reviews to authenticated;
