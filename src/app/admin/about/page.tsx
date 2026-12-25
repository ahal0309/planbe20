"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Loader2 } from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { AboutContent } from "@/lib/cms/types";

const DEFAULT_INTRO_PARAGRAPHS = [
  "With over 100 completed projects across residential, commercial, hospitality, and institutional sectors, including homes, interiors, resorts, commercial developments, community halls, and churches, we offer comprehensive, multidisciplinary design solutions from concept to completion. Our approach balances functionality, sustainability, and timeless aesthetics, ensuring every project responds thoughtfully to its site, environment, and the people who experience it.",
  "Beyond design, we provide integrated project management and site supervision, delivering quality, precision, and seamless execution from the initial concept to final handover. Guided by thoughtful design, honest materials, and a commitment to performance, we create comfortable, efficient, and lasting spaces that truly belong to their place and purpose.",
];

const DEFAULT_PHILOSOPHY_PARAGRAPHS = [
  "We believe great architecture begins with understanding people. Every project is shaped around the way our clients live, work, and interact with their environment, creating spaces that are intuitive, functional, and deeply personal.",
  "Our design process is guided by context, craftsmanship, and long-term value. Rather than following trends, we focus on creating meaningful spaces with clarity, purpose, and a strong connection to their surroundings—spaces that remain relevant and enriching for years to come.",
];

export default function AboutCmsPage() {
  const [form, setForm] = useState<Partial<AboutContent>>({
    singleton_key: "default",
    company_name: "",
    hero_kicker: "",
    hero_heading: "",
    intro_lead: "",
    intro_paragraphs: [],
    philosophy_lead: "",
    philosophy_paragraphs: [],
    vision_lead: "",
    vision_description: "",
    hero_image_url: "",
  });
  const [introText, setIntroText] = useState("");
  const [philosophyText, setPhilosophyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("about_content")
        .select("*")
        .eq("singleton_key", "default")
        .single();

      if (data) {
        const row = data as AboutContent;
        setForm(row);
        setIntroText(
          row.intro_paragraphs && row.intro_paragraphs.length > 0
            ? row.intro_paragraphs.join("\n\n")
            : DEFAULT_INTRO_PARAGRAPHS.join("\n\n")
        );
        setPhilosophyText(
          row.philosophy_paragraphs && row.philosophy_paragraphs.length > 0
            ? row.philosophy_paragraphs.join("\n\n")
            : DEFAULT_PHILOSOPHY_PARAGRAPHS.join("\n\n")
        );
      } else {
        setIntroText(DEFAULT_INTRO_PARAGRAPHS.join("\n\n"));
        setPhilosophyText(DEFAULT_PHILOSOPHY_PARAGRAPHS.join("\n\n"));
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        ...form,
        singleton_key: "default",
        intro_paragraphs: introText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        philosophy_paragraphs: philosophyText
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
      };

      const { error } = await supabase
        .from("about_content")
        .upsert(payload, { onConflict: "singleton_key" });

      if (error) throw error;
      setToast({ type: "success", text: "About Us content saved successfully." });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save About Us content.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-[#6A6A6A]">Loading About Us content...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#111111] font-medium">About Us CMS</h1>
        <p className="text-sm text-[#6A6A6A] mt-1">
          Edit studio introduction, philosophy, vision, and company photography.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Studio Header & Photo
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Company Name
              </label>
              <input
                type="text"
                required
                value={form.company_name || ""}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Hero Kicker
              </label>
              <input
                type="text"
                value={form.hero_kicker || ""}
                onChange={(e) => setForm({ ...form, hero_kicker: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Hero Heading
              </label>
              <input
                type="text"
                value={form.hero_heading || ""}
                onChange={(e) => setForm({ ...form, hero_heading: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
              />
            </div>
          </div>

          <ImageUploadField
            label="Company Photograph"
            value={form.hero_image_url || ""}
            onChange={(url) => setForm({ ...form, hero_image_url: url })}
            folder="about"
          />
        </div>

        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Who We Are
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Lead Statement
            </label>
            <textarea
              rows={2}
              value={form.intro_lead || ""}
              onChange={(e) => setForm({ ...form, intro_lead: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Additional Paragraphs (separate with a blank line)
            </label>
            <textarea
              rows={5}
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
        </div>

        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Our Philosophy
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Philosophy Lead
            </label>
            <textarea
              rows={2}
              value={form.philosophy_lead || ""}
              onChange={(e) => setForm({ ...form, philosophy_lead: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Philosophy Paragraphs (separate with a blank line)
            </label>
            <textarea
              rows={4}
              value={philosophyText}
              onChange={(e) => setPhilosophyText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
        </div>

        <div className="bg-white border border-black/10 rounded-xl p-6 space-y-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5A3728]">
            Our Vision
          </h2>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Vision Lead
            </label>
            <textarea
              rows={2}
              value={form.vision_lead || ""}
              onChange={(e) => setForm({ ...form, vision_lead: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
              Vision Description
            </label>
            <textarea
              rows={3}
              value={form.vision_description || ""}
              onChange={(e) => setForm({ ...form, vision_description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2 transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save About Us Changes
          </button>
        </div>
      </form>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
