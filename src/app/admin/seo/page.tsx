"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Loader2 } from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { PageSeoRow } from "@/lib/cms/types";

export default function SeoCmsPage() {
  const [pages, setPages] = useState<PageSeoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("page_seo").select("*").order("page_label");
      if (data) setPages(data as PageSeoRow[]);
      setLoading(false);
    };
    load();
  }, []);

  const updateField = (id: string, field: keyof PageSeoRow, value: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleSave = async (page: PageSeoRow) => {
    setSavingId(page.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("page_seo")
        .update({
          meta_title: page.meta_title,
          meta_description: page.meta_description,
          og_image_url: page.og_image_url,
          seo_slug: page.seo_slug,
          image_alt_text: page.image_alt_text,
        })
        .eq("id", page.id);
      if (error) throw error;
      setToast({ type: "success", text: `SEO saved for ${page.page_label}.` });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save SEO settings.",
      });
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-[#6A6A6A]">Loading SEO settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#111111] font-medium">SEO Management</h1>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Configure meta titles, descriptions, and Open Graph images for every public page.
        </p>
      </div>

      <div className="space-y-5">
        {pages.map((page) => (
          <div key={page.id} className="bg-white border border-black/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <div>
                <h2 className="font-serif text-xl text-[#111111]">{page.page_label}</h2>
                <p className="text-xs font-mono text-[#8A8A8A]">{page.seo_slug || page.page_key}</p>
              </div>
              <button
                type="button"
                onClick={() => handleSave(page)}
                disabled={savingId === page.id}
                className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                {savingId === page.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Save
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Meta Title
                </label>
                <input
                  type="text"
                  value={page.meta_title || ""}
                  onChange={(e) => updateField(page.id, "meta_title", e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Image Alt Text
                </label>
                <input
                  type="text"
                  value={page.image_alt_text || ""}
                  onChange={(e) => updateField(page.id, "image_alt_text", e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={page.meta_description || ""}
                onChange={(e) => updateField(page.id, "meta_description", e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
              />
            </div>

            <ImageUploadField
              label="Open Graph Image"
              value={page.og_image_url || ""}
              onChange={(url) => updateField(page.id, "og_image_url", url)}
              folder="seo"
            />
          </div>
        ))}
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
