"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Loader2 } from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { SiteSettings } from "@/lib/cms/types";

export default function SettingsCmsPage() {
  const [form, setForm] = useState<Partial<SiteSettings>>({
    singleton_key: "default",
    studio_name: "",
    logo_url: "",
    favicon_url: "",
    contact_email: "",
    phone_number: "",
    whatsapp_number: "",
    office_address: "",
    google_maps_url: "",
    instagram_url: "",
    facebook_url: "",
    linkedin_url: "",
    youtube_url: "",
    footer_description: "",
    copyright_text: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("site_settings")
        .select("*")
        .eq("singleton_key", "default")
        .single();
      if (data) setForm(data as SiteSettings);
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("site_settings")
        .upsert({ ...form, singleton_key: "default" }, { onConflict: "singleton_key" });
      if (error) throw error;
      setToast({ type: "success", text: "Website settings saved successfully." });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-[#6A6A6A]">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#111111] font-medium">Website Settings</h1>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Update global branding, contact info, social media links, and footer content.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Brand Identity
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
              Studio Name
            </label>
            <input
              type="text"
              required
              value={form.studio_name || ""}
              onChange={(e) => setForm({ ...form, studio_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <ImageUploadField
              label="Website Logo"
              value={form.logo_url || ""}
              onChange={(url) => setForm({ ...form, logo_url: url })}
              folder="branding"
            />
            <ImageUploadField
              label="Favicon"
              value={form.favicon_url || ""}
              onChange={(url) => setForm({ ...form, favicon_url: url })}
              folder="branding"
            />
          </div>
        </div>

        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Contact & Location
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                Contact Email
              </label>
              <input type="email" value={form.contact_email || ""} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                Phone Number
              </label>
              <input type="text" value={form.phone_number || ""} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                Office Address
              </label>
              <input type="text" value={form.office_address || ""} onChange={(e) => setForm({ ...form, office_address: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                Google Maps Link
              </label>
              <input type="url" value={form.google_maps_url || ""} onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Social Media Links
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">Instagram URL</label>
              <input type="url" value={form.instagram_url || ""} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">Facebook URL</label>
              <input type="url" value={form.facebook_url || ""} onChange={(e) => setForm({ ...form, facebook_url: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">LinkedIn URL</label>
              <input type="url" value={form.linkedin_url || ""} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">YouTube URL</label>
              <input type="url" value={form.youtube_url || ""} onChange={(e) => setForm({ ...form, youtube_url: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Footer Content
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">Footer Description</label>
            <textarea rows={2} value={form.footer_description || ""} onChange={(e) => setForm({ ...form, footer_description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">Copyright Text</label>
            <input type="text" value={form.copyright_text || ""} onChange={(e) => setForm({ ...form, copyright_text: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2 transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
        </div>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
