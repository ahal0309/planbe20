"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Loader2, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { HeroSlideItem, HomepageContent } from "@/lib/cms/types";

const DEFAULT_SLIDES: HeroSlideItem[] = [
  { video_url: "/hero-video-1.mp4", tagline: "Bë Creative", media_type: "video" },
  { video_url: "/hero-video-2.mp4", tagline: "Bë Different", media_type: "video" },
  { video_url: "/hero-video-3.mp4", tagline: "Bë Sustainable", media_type: "video" },
  { video_url: "/hero-video-4.mp4", tagline: "Bë Inspired", media_type: "video" },
];

export default function HomepageCmsPage() {
  const [form, setForm] = useState<Partial<HomepageContent>>({
    singleton_key: "default",
    hero_heading: "Design your way of being",
    hero_description: "",
    hero_media_url: "/hero-video-1.mp4",
    hero_media_type: "video",
    intro_kicker: "",
    intro_heading: "",
    intro_description: "",
    cta_heading: "",
    cta_button_text: "",
    cta_button_link: "",
  });
  const [slides, setSlides] = useState<HeroSlideItem[]>(DEFAULT_SLIDES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("homepage_content")
        .select("*")
        .eq("singleton_key", "default")
        .maybeSingle();

      if (data) {
        const row = data as HomepageContent;
        setForm(row);
        if (Array.isArray(row.hero_slides) && row.hero_slides.length > 0) {
          setSlides(row.hero_slides);
        }
      }
      setLoading(false);
    };
    load();
  }, []);

  const addSlide = () => {
    setSlides((prev) => [
      ...prev,
      { video_url: "", tagline: "Bë Inspired", media_type: "video" },
    ]);
  };

  const removeSlide = (idx: number) => {
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateSlide = (idx: number, patch: Partial<HeroSlideItem>) => {
    setSlides((prev) =>
      prev.map((slide, i) => (i === idx ? { ...slide, ...patch } : slide))
    );
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const cleanSlides = slides.filter((s) => s.video_url.trim() !== "");
      const payload = {
        ...form,
        singleton_key: "default",
        hero_slides: cleanSlides,
        hero_media_url: cleanSlides[0]?.video_url || form.hero_media_url || "/hero-video-1.mp4",
      };

      const { error } = await supabase
        .from("homepage_content")
        .upsert(payload, { onConflict: "singleton_key" });

      if (error) throw error;
      setToast({ type: "success", text: "Homepage content & hero slides saved." });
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
      <div>
        <h1 className="font-serif text-3xl text-[#111111] font-medium">Homepage CMS</h1>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Manage hero headline, sliding video panels & taglines, process intro, and CTA.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hero Headline */}
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Hero Headline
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
                Hero Description
              </label>
              <input
                type="text"
                value={form.hero_description || ""}
                onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
          </div>
        </div>

        {/* Hero Slides Manager */}
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
                Hero Slides ({slides.length})
              </h2>
              <p className="text-xs text-[#6A6A6A] mt-0.5">
                Add, remove, reorder slides, change each video/image, and edit tagline text (e.g. &ldquo;Bë Sustainable&rdquo;).
              </p>
            </div>
            <button
              type="button"
              onClick={addSlide}
              className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold flex items-center gap-1.5 w-fit transition"
            >
              <Plus className="w-4 h-4" />
              Add Slide
            </button>
          </div>

          <div className="space-y-4">
            {slides.map((slide, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#FAF9F7] border border-black/10 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5A3728]">
                    Slide {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSlide(idx, 1)}
                      disabled={idx === slides.length - 1}
                      className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSlide(idx)}
                      disabled={slides.length <= 1}
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 disabled:opacity-30"
                      title="Remove slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                      Slide Tagline Text (e.g. Bë Sustainable)
                    </label>
                    <input
                      type="text"
                      value={slide.tagline}
                      onChange={(e) => updateSlide(idx, { tagline: e.target.value })}
                      placeholder="Bë Sustainable"
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                      Media Type
                    </label>
                    <select
                      value={slide.media_type || "video"}
                      onChange={(e) =>
                        updateSlide(idx, { media_type: e.target.value as "video" | "image" })
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-white border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                    >
                      <option value="video">Video</option>
                      <option value="image">Image</option>
                    </select>
                  </div>
                </div>

                <ImageUploadField
                  label="Slide Video / Image"
                  value={slide.video_url}
                  onChange={(url) => updateSlide(idx, { video_url: url })}
                  folder="homepage"
                  accept="image/*,video/*"
                />
              </div>
            ))}
          </div>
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
