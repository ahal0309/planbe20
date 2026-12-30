-- ============================================================
-- Plan Bē CMS - Dynamic Hero Slides Column
-- Migration: 003_hero_slides.sql
-- ============================================================

alter table public.homepage_content
  add column if not exists hero_slides jsonb default '[]'::jsonb;
