import { createClient } from "@/lib/supabase/server";
import type {
  SiteSettings,
  HomepageContent,
  AboutContent,
  TeamMemberRow,
  ServiceRow,
  ProjectRow,
  ProjectImageRow,
  PageSeoRow,
} from "@/lib/cms/types";

export async function getSiteSettings(): Promise<SiteSettings | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_settings")
      .select("*")
      .eq("singleton_key", "default")
      .maybeSingle();
    return (data as SiteSettings) || null;
  } catch {
    return null;
  }
}

export async function getHomepageContent(): Promise<HomepageContent | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("homepage_content")
      .select("*")
      .eq("singleton_key", "default")
      .maybeSingle();
    return (data as HomepageContent) || null;
  } catch {
    return null;
  }
}

export async function getAboutContent(): Promise<AboutContent | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("about_content")
      .select("*")
      .eq("singleton_key", "default")
      .maybeSingle();
    return (data as AboutContent) || null;
  } catch {
    return null;
  }
}

export async function getActiveTeamMembers(): Promise<TeamMemberRow[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("team_members")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });
    return (data as TeamMemberRow[]) || [];
  } catch {
    return [];
  }
}

export async function getPublishedServices(): Promise<ServiceRow[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("services")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true });
    return (data as ServiceRow[]) || [];
  } catch {
    return [];
  }
}

export async function getPublishedProjects(): Promise<ProjectRow[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("display_order", { ascending: true });
    return (data as ProjectRow[]) || [];
  } catch {
    return [];
  }
}

export async function getProjectBySlug(
  slug: string
): Promise<{ project: ProjectRow; images: ProjectImageRow[] } | null> {
  try {
    const supabase = await createClient();
    const { data: project } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (!project) return null;

    const { data: images } = await supabase
      .from("project_images")
      .select("*")
      .eq("project_id", project.id)
      .order("display_order", { ascending: true });

    return {
      project: project as ProjectRow,
      images: (images as ProjectImageRow[]) || [],
    };
  } catch {
    return null;
  }
}

export async function getPageSeo(pageKey: string): Promise<PageSeoRow | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("page_seo")
      .select("*")
      .eq("page_key", pageKey)
      .maybeSingle();
    return (data as PageSeoRow) || null;
  } catch {
    return null;
  }
}
