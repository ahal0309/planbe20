-- ============================================================
-- Plan Bē Architectural Design Studio - CMS Database Schema
-- Migration: 001_cms_schema.sql
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Helper function: auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- 1. PROFILES (Admin role management)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'user' check (role in ('admin', 'editor', 'user')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Helper function: check if current user is admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile row on auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 2. SITE SETTINGS (Single global row)
-- ============================================================
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key text unique not null default 'default',
  studio_name text not null default 'Plan Bē Architectural Design Studio',
  logo_url text default '/logo_new.png',
  favicon_url text default '/logo_new.jpeg',
  contact_email text default 'mails@planbe.co.in',
  phone_number text default '+91 79070 82793',
  whatsapp_number text default '',
  office_address text default 'First Floor, Velleparambil building, Kaloor, Cochin-17, Kerala',
  google_maps_url text default 'https://maps.app.goo.gl/Z3ZjR9WyYbu71oW19',
  instagram_url text default 'https://www.instagram.com/plan.be_designstudio_kochi',
  facebook_url text default 'https://www.facebook.com/planbdesignstudiokochi/',
  linkedin_url text default 'https://www.linkedin.com/in/planbe-architectural-design-studio-121055426',
  youtube_url text default 'https://www.youtube.com/@planbdesignstudio4654',
  footer_description text default 'A multidisciplinary architectural and design practice delivering innovative and context-driven projects.',
  copyright_text text default '© 2025 Plan Bē Architectural Design Studio. All rights reserved.',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_updated_at on public.site_settings;
create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 3. HOMEPAGE CONTENT (Single row)
-- ============================================================
create table if not exists public.homepage_content (
  id uuid primary key default gen_random_uuid(),
  singleton_key text unique not null default 'default',
  hero_heading text not null default 'Design your way of being',
  hero_description text default 'Crafting climate-responsive, contextual, and enduring spaces rooted in Kerala.',
  hero_media_url text default '/hero-video-1.mp4',
  hero_media_type text default 'video' check (hero_media_type in ('image', 'video')),
  intro_kicker text default 'Process',
  intro_heading text default 'How Your Home Comes Together',
  intro_description text default 'A thoughtful design journey shaped by collaboration, creativity, and craftsmanship — transforming ideas into spaces that truly belong to you.',
  cta_heading text default 'Design Your Way of Being.',
  cta_button_text text default 'Request a Consultation',
  cta_button_link text default '/contact#inquiry',
  featured_project_ids uuid[] default '{}',
  featured_service_ids uuid[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists homepage_content_updated_at on public.homepage_content;
create trigger homepage_content_updated_at
  before update on public.homepage_content
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 4. ABOUT CONTENT (Single row)
-- ============================================================
create table if not exists public.about_content (
  id uuid primary key default gen_random_uuid(),
  singleton_key text unique not null default 'default',
  company_name text not null default 'Plan Be Design Studio',
  hero_kicker text default 'About Us',
  hero_heading text default 'Designing Spaces That Belong',
  intro_lead text default 'Plan Be Design Studio is a Kochi-based architectural and interior design practice established in 2018, creating climate-responsive, contextual, and enduring spaces rooted in Kerala’s tropical climate, culture, and landscape.',
  intro_paragraphs jsonb default '[]'::jsonb,
  philosophy_lead text default 'We seek inspiration in simplicity, finding harmony between architecture, nature, and everyday life.',
  philosophy_paragraphs jsonb default '[]'::jsonb,
  vision_lead text default 'To shape a built environment where architecture responds intelligently to place, enhances everyday experiences, and contributes positively to the communities it serves.',
  vision_description text default 'Through thoughtful design, innovation, and a commitment to quality, we aspire to create timeless spaces that inspire, endure, and leave a lasting impact on people and their surroundings.',
  hero_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists about_content_updated_at on public.about_content;
create trigger about_content_updated_at
  before update on public.about_content
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 5. TEAM MEMBERS
-- ============================================================
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  full_name text not null,
  designation text not null,
  company text default 'Plan Be Design Studio',
  photo_url text,
  short_bio text,
  highlights jsonb default '[]'::jsonb,
  profile_paragraphs jsonb default '[]'::jsonb,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_team_members_order on public.team_members(display_order);
create index if not exists idx_team_members_active on public.team_members(is_active);

drop trigger if exists team_members_updated_at on public.team_members;
create trigger team_members_updated_at
  before update on public.team_members
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 6. SERVICES
-- ============================================================
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  tag text,
  short_description text,
  full_description text,
  main_image_url text,
  additional_images jsonb default '[]'::jsonb,
  display_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published')),
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_order on public.services(display_order);
create index if not exists idx_services_status on public.services(status);

drop trigger if exists services_updated_at on public.services;
create trigger services_updated_at
  before update on public.services
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 7. PROJECTS
-- ============================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  category text not null default 'RESIDENTIAL',
  location text,
  completion_year text,
  short_description text,
  full_description text,
  challenge text,
  approach text,
  solution text,
  cover_image_url text,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_order on public.projects(display_order);
create index if not exists idx_projects_status on public.projects(status);
create index if not exists idx_projects_featured on public.projects(is_featured);
create index if not exists idx_projects_category on public.projects(category);

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 8. PROJECT IMAGES (Gallery images per project)
-- ============================================================
create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  image_url text not null,
  alt_text text default '',
  category text default 'Residential',
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_images_project on public.project_images(project_id);
create index if not exists idx_project_images_order on public.project_images(display_order);

drop trigger if exists project_images_updated_at on public.project_images;
create trigger project_images_updated_at
  before update on public.project_images
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 9. CONTACT ENQUIRIES
-- ============================================================
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_status on public.contact_enquiries(status);
create index if not exists idx_enquiries_created on public.contact_enquiries(created_at desc);

drop trigger if exists contact_enquiries_updated_at on public.contact_enquiries;
create trigger contact_enquiries_updated_at
  before update on public.contact_enquiries
  for each row execute function public.handle_updated_at();

-- ============================================================
-- 10. PAGE SEO
-- ============================================================
create table if not exists public.page_seo (
  id uuid primary key default gen_random_uuid(),
  page_key text unique not null,
  page_label text not null,
  meta_title text,
  meta_description text,
  og_image_url text,
  seo_slug text,
  image_alt_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists page_seo_updated_at on public.page_seo;
create trigger page_seo_updated_at
  before update on public.page_seo
  for each row execute function public.handle_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.homepage_content enable row level security;
alter table public.about_content enable row level security;
alter table public.team_members enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.page_seo enable row level security;

-- Profiles
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Admins can manage profiles" on public.profiles;
create policy "Admins can manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Site Settings (Public read, Admin write)
drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings" on public.site_settings
  for select using (true);

drop policy if exists "Admin write site_settings" on public.site_settings;
create policy "Admin write site_settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Homepage Content
drop policy if exists "Public read homepage_content" on public.homepage_content;
create policy "Public read homepage_content" on public.homepage_content
  for select using (true);

drop policy if exists "Admin write homepage_content" on public.homepage_content;
create policy "Admin write homepage_content" on public.homepage_content
  for all using (public.is_admin()) with check (public.is_admin());

-- About Content
drop policy if exists "Public read about_content" on public.about_content;
create policy "Public read about_content" on public.about_content
  for select using (true);

drop policy if exists "Admin write about_content" on public.about_content;
create policy "Admin write about_content" on public.about_content
  for all using (public.is_admin()) with check (public.is_admin());

-- Team Members (Public sees active only, Admin sees all)
drop policy if exists "Public read active team_members" on public.team_members;
create policy "Public read active team_members" on public.team_members
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admin write team_members" on public.team_members;
create policy "Admin write team_members" on public.team_members
  for all using (public.is_admin()) with check (public.is_admin());

-- Services (Public sees published only, Admin sees all)
drop policy if exists "Public read published services" on public.services;
create policy "Public read published services" on public.services
  for select using (status = 'published' or public.is_admin());

drop policy if exists "Admin write services" on public.services;
create policy "Admin write services" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

-- Projects (Public sees published only, Admin sees all)
drop policy if exists "Public read published projects" on public.projects;
create policy "Public read published projects" on public.projects
  for select using (status = 'published' or public.is_admin());

drop policy if exists "Admin write projects" on public.projects;
create policy "Admin write projects" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

-- Project Images (Public sees images of published projects or unattached gallery images)
drop policy if exists "Public read project_images" on public.project_images;
create policy "Public read project_images" on public.project_images
  for select using (
    project_id is null
    or exists (select 1 from public.projects p where p.id = project_id and p.status = 'published')
    or public.is_admin()
  );

drop policy if exists "Admin write project_images" on public.project_images;
create policy "Admin write project_images" on public.project_images
  for all using (public.is_admin()) with check (public.is_admin());

-- Contact Enquiries (Public can ONLY INSERT; only Admin can SELECT/UPDATE/DELETE)
drop policy if exists "Public insert contact_enquiries" on public.contact_enquiries;
create policy "Public insert contact_enquiries" on public.contact_enquiries
  for insert with check (true);

drop policy if exists "Admin read contact_enquiries" on public.contact_enquiries;
create policy "Admin read contact_enquiries" on public.contact_enquiries
  for select using (public.is_admin());

drop policy if exists "Admin update contact_enquiries" on public.contact_enquiries;
create policy "Admin update contact_enquiries" on public.contact_enquiries
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admin delete contact_enquiries" on public.contact_enquiries;
create policy "Admin delete contact_enquiries" on public.contact_enquiries
  for delete using (public.is_admin());

-- Page SEO (Public read, Admin write)
drop policy if exists "Public read page_seo" on public.page_seo;
create policy "Public read page_seo" on public.page_seo
  for select using (true);

drop policy if exists "Admin write page_seo" on public.page_seo;
create policy "Admin write page_seo" on public.page_seo
  for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- STORAGE BUCKET: cms-media (Public read, Admin write)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('cms-media', 'cms-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read cms-media" on storage.objects;
create policy "Public read cms-media" on storage.objects
  for select using (bucket_id = 'cms-media');

drop policy if exists "Admin insert cms-media" on storage.objects;
create policy "Admin insert cms-media" on storage.objects
  for insert with check (bucket_id = 'cms-media' and public.is_admin());

drop policy if exists "Admin update cms-media" on storage.objects;
create policy "Admin update cms-media" on storage.objects
  for update using (bucket_id = 'cms-media' and public.is_admin());

drop policy if exists "Admin delete cms-media" on storage.objects;
create policy "Admin delete cms-media" on storage.objects
  for delete using (bucket_id = 'cms-media' and public.is_admin());

-- ============================================================
-- DEFAULT SEED ROWS (Idempotent)
-- ============================================================
insert into public.site_settings (singleton_key) values ('default')
on conflict (singleton_key) do nothing;

insert into public.homepage_content (singleton_key) values ('default')
on conflict (singleton_key) do nothing;

insert into public.about_content (singleton_key) values ('default')
on conflict (singleton_key) do nothing;

insert into public.page_seo (page_key, page_label, meta_title, meta_description, seo_slug) values
  ('home', 'Homepage', 'Plan Bē Architectural Design Studio | Home', 'We seek inspiration in simplicity, finding harmony between architecture, nature, and everyday life.', '/'),
  ('about', 'About Us', 'About Us | Plan Bē Architectural Design Studio', 'Learn about Plan Be Design Studio, our philosophy, vision, and team.', '/about'),
  ('services', 'Services', 'Services | Plan Bē Architectural Design Studio', 'Architecture, interior design, landscape design, and project management services.', '/services'),
  ('projects', 'Projects', 'Projects | Plan Bē Architectural Design Studio', 'Explore our curated portfolio of residential, commercial, and hospitality projects.', '/projects'),
  ('gallery', 'Gallery', 'Gallery | Plan Bē Architectural Design Studio', 'Visual archive of Plan Bē architectural and interior design works.', '/gallery'),
  ('contact', 'Contact', 'Contact Us | Plan Bē Architectural Design Studio', 'Get in touch with Plan Bē Architectural Design Studio in Kochi, Kerala.', '/contact')
on conflict (page_key) do nothing;

-- ============================================================
-- TABLE GRANTS (Required for newer Supabase projects)
-- ============================================================
grant usage on schema public to anon, authenticated;

grant select on table
  public.site_settings,
  public.homepage_content,
  public.about_content,
  public.team_members,
  public.services,
  public.projects,
  public.project_images,
  public.page_seo
to anon, authenticated;

grant insert, update, delete on table
  public.profiles,
  public.site_settings,
  public.homepage_content,
  public.about_content,
  public.team_members,
  public.services,
  public.projects,
  public.project_images,
  public.contact_enquiries,
  public.page_seo
to authenticated;

grant select on table public.profiles, public.contact_enquiries to authenticated;
grant insert on table public.contact_enquiries to anon;
