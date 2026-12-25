"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Loader2 } from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { HomepageContent, ProjectRow, ServiceRow } from "@/lib/cms/types";

export default function HomepageCmsPage() {
  const [form, setForm] = useState<Partial<HomepageContent>>({
    singleton_key: "default",
    hero_heading: "",
    hero_description: "",
    hero_media_url: "",
    hero_media_type: "video",
    intro_kicker: "",
    intro_heading: "",
    intro_description: "",
    cta_heading: "",
    cta_button_text: "",
    cta_button_link: "",
    featured_project_ids: [],
    featured_service_ids: [],
  });
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [contentRes, projRes, servRes] = await Promise.all([
        supabase
          .from("homepage_content")
          .select("*")
          .eq("singleton_key", "default")
          .single(),
        supabase.from("projects").select("*").order("display_order"),
        supabase.from("services").select("*").order("display_order"),
      ]);

      if (contentRes.data) setForm(contentRes.data as HomepageContent);
      if (projRes.data) setProjects(projRes.data as ProjectRow[]);
      if (servRes.data) setServices(servRes.data as ServiceRow[]);
      setLoading(false);
    };
    load();
  }, []);

  const toggleId = (key: "featured_project_ids" | "featured_service_ids", id: string) => {
    const current = form[key] || [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setForm({ ...form, [key]: next });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("homepage_content")
        .upsert({ ...form, singleton_key: "default" }, { onConflict: "singleton_key" });

      if (error) throw error;
      setToast({ type: "success", text: "Homepage content saved successfully." });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save homepage content.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-[#6A6A6A]">Loading homepage content...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Homepage CMS</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Manage hero headline, media, process intro, featured items, and CTA.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hero Section */}
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Hero Section
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Main Hero Heading
              </label>
              <input
                type="text"
                required
                value={form.hero_heading || ""}
                onChange={(e) => setForm({ ...form, hero_heading: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Hero Media Type
              </label>
              <select
                value={form.hero_media_type || "video"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hero_media_type: e.target.value as "image" | "video",
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              >
                <option value="video">Video</option>
                <option value="image">Image</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Hero Description
            </label>
            <textarea
              rows={2}
              value={form.hero_description || ""}
              onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>

          <ImageUploadField
            label="Hero Background Media (Image or Video URL)"
            value={form.hero_media_url || ""}
            onChange={(url) => setForm({ ...form, hero_media_url: url })}
            folder="homepage"
            accept="image/*,video/*"
          />
        </div>

        {/* Intro / Process Section */}
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Homepage Introduction / Process
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Section Kicker
              </label>
              <input
                type="text"
                value={form.intro_kicker || ""}
                onChange={(e) => setForm({ ...form, intro_kicker: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Section Heading
              </label>
              <input
                type="text"
                value={form.intro_heading || ""}
                onChange={(e) => setForm({ ...form, intro_heading: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Section Description
            </label>
            <textarea
              rows={3}
              value={form.intro_description || ""}
              onChange={(e) => setForm({ ...form, intro_description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Call To Action
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                CTA Heading
              </label>
              <input
                type="text"
                value={form.cta_heading || ""}
                onChange={(e) => setForm({ ...form, cta_heading: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Button Text
              </label>
              <input
                type="text"
                value={form.cta_button_text || ""}
                onChange={(e) => setForm({ ...form, cta_button_text: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Button Link
              </label>
              <input
                type="text"
                value={form.cta_button_link || ""}
                onChange={(e) => setForm({ ...form, cta_button_link: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2 transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Homepage Changes
          </button>
        </div>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
