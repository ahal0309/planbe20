export interface SiteSettings {
  id: string;
  singleton_key: string;
  studio_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  contact_email: string | null;
  phone_number: string | null;
  whatsapp_number: string | null;
  office_address: string | null;
  google_maps_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  linkedin_url: string | null;
  youtube_url: string | null;
  footer_description: string | null;
  copyright_text: string | null;
  updated_at?: string;
}

export interface HeroSlideItem {
  video_url: string;
  tagline: string;
  media_type?: "video" | "image";
}

export interface HomepageContent {
  id: string;
  singleton_key: string;
  hero_heading: string;
  hero_description: string | null;
  hero_media_url: string | null;
  hero_media_type: "image" | "video";
  hero_slides?: HeroSlideItem[];
  intro_kicker: string | null;
  intro_heading: string | null;
  intro_description: string | null;
  cta_heading: string | null;
  cta_button_text: string | null;
  cta_button_link: string | null;
  featured_project_ids: string[];
  featured_service_ids: string[];
  updated_at?: string;
}

export interface AboutContent {
  id: string;
  singleton_key: string;
  company_name: string;
  hero_kicker: string | null;
  hero_heading: string | null;
  intro_lead: string | null;
  intro_paragraphs: string[];
  philosophy_lead: string | null;
  philosophy_paragraphs: string[];
  vision_lead: string | null;
  vision_description: string | null;
  hero_image_url: string | null;
  updated_at?: string;
}

export interface TeamMemberRow {
  id: string;
  slug: string;
  full_name: string;
  designation: string;
  company: string | null;
  photo_url: string | null;
  short_bio: string | null;
  highlights: string[];
  profile_paragraphs: string[];
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ServiceRow {
  id: string;
  title: string;
  slug: string;
  tag: string | null;
  short_description: string | null;
  full_description: string | null;
  main_image_url: string | null;
  additional_images: string[];
  display_order: number;
  status: "draft" | "published";
  seo_title: string | null;
  seo_description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  location: string | null;
  completion_year: string | null;
  short_description: string | null;
  full_description: string | null;
  challenge: string | null;
  approach: string | null;
  solution: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  display_order: number;
  status: "draft" | "published";
  seo_title: string | null;
  seo_description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectImageRow {
  id: string;
  project_id: string | null;
  image_url: string;
  alt_text: string | null;
  category: string | null;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ContactEnquiryRow {
  id: string;
  customer_name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  status: "new" | "in_progress" | "completed";
  created_at: string;
  updated_at?: string;
}

export interface FaqRow {
  id: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PageSeoRow {
  id: string;
  page_key: string;
  page_label: string;
  meta_title: string | null;
  meta_description: string | null;
  og_image_url: string | null;
  seo_slug: string | null;
  image_alt_text: string | null;
  updated_at?: string;
}

export interface ClientReviewRow {
  id: string;
  client_name: string;
  role: string;
  review: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface JobRow {
  id: string;
  title: string;
  category: string;
  location: string;
  employment_type: string;
  description: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface JobApplicationRow {
  id: string;
  job_id: string | null;
  job_title: string;
  full_name: string;
  email: string;
  phone: string | null;
  portfolio_url: string | null;
  cover_letter: string | null;
  cv_url: string | null;
  status: "new" | "reviewed" | "shortlisted" | "rejected";
  created_at: string;
  updated_at?: string;
}

export interface FaqRow {
  id: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
