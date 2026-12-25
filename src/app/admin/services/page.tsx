"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import { slugify, type ServiceRow } from "@/lib/cms/types";

const emptyService: Partial<ServiceRow> = {
  title: "",
  slug: "",
  tag: "",
  short_description: "",
  full_description: "",
  main_image_url: "",
  display_order: 0,
  status: "published",
  seo_title: "",
  seo_description: "",
};

export default function ServicesCmsPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<ServiceRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadServices = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("display_order", { ascending: true });
    if (data) setServices(data as ServiceRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        title: editing.title.trim(),
        slug: (editing.slug || slugify(editing.title)).trim(),
        tag: editing.tag || null,
        short_description: editing.short_description || null,
        full_description: editing.full_description || null,
        main_image_url: editing.main_image_url || null,
        display_order: editing.display_order ?? 0,
        status: editing.status || "published",
        seo_title: editing.seo_title || null,
        seo_description: editing.seo_description || null,
      };

      const { error } = editing.id
        ? await supabase.from("services").update(payload).eq("id", editing.id)
        : await supabase.from("services").insert(payload);

      if (error) throw error;
      setToast({
        type: "success",
        text: editing.id ? "Service updated." : "Service created.",
      });
      setEditing(null);
      loadServices();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save service.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase.from("services").delete().eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "Service deleted." });
      loadServices();
    }
    setDeleteTarget(null);
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= services.length) return;
    const a = services[idx];
    const b = services[swapIdx];
    const supabase = createClient();
    await Promise.all([
      supabase.from("services").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("services").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    loadServices();
  };

  const toggleStatus = async (s: ServiceRow) => {
    const supabase = createClient();
    const nextStatus = s.status === "published" ? "draft" : "published";
    const { error } = await supabase
      .from("services")
      .update({ status: nextStatus })
      .eq("id", s.id);
    if (error) setToast({ type: "error", text: error.message });
    else loadServices();
  };

  const handleSeedDefaultServices = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const rows = [
        {
          title: "Architectural Design",
          slug: "architectural-design",
          tag: "Residential · Commercial · Hospitality · Institutional",
          short_description:
            "We design buildings that respond to their context, climate, and purpose. From initial concepts and planning to detailed drawings, approvals, and construction support, our architectural services are tailored to create spaces that are functional, sustainable, and timeless. Every project is carefully developed to balance aesthetics, performance, and the unique aspirations of each client.",
          full_description:
            "We design buildings that respond to their context, climate, and purpose. From initial concepts and planning to detailed drawings, approvals, and construction support, our architectural services are tailored to create spaces that are functional, sustainable, and timeless. Every project is carefully developed to balance aesthetics, performance, and the unique aspirations of each client.",
          main_image_url: "/akhil.png",
          display_order: 0,
          status: "published",
        },
        {
          title: "Interior Design",
          slug: "interior-design",
          tag: "Spaces Designed Around People",
          short_description:
            "Our interior design approach focuses on creating environments that are elegant, functional, and deeply personal. Through careful attention to materials, lighting, proportions, and detail, we craft interiors that reflect the character of the people who use them while enhancing comfort and everyday living. The result is a cohesive space that feels refined, practical, and enduring.",
          full_description:
            "Our interior design approach focuses on creating environments that are elegant, functional, and deeply personal. Through careful attention to materials, lighting, proportions, and detail, we craft interiors that reflect the character of the people who use them while enhancing comfort and everyday living. The result is a cohesive space that feels refined, practical, and enduring.",
          main_image_url: "/amal.png",
          display_order: 1,
          status: "published",
        },
        {
          title: "Landscape Design",
          slug: "landscape-design",
          tag: "Bringing Nature Into Everyday Living",
          short_description:
            "We believe architecture and landscape should work together as one. Our landscape design services include site planning, planting design, outdoor living spaces, hardscape development, and ecological integration. By responding to the site's natural features and climate, we create outdoor environments that enrich the overall experience of a place and strengthen the connection between people and nature.",
          full_description:
            "We believe architecture and landscape should work together as one. Our landscape design services include site planning, planting design, outdoor living spaces, hardscape development, and ecological integration. By responding to the site's natural features and climate, we create outdoor environments that enrich the overall experience of a place and strengthen the connection between people and nature.",
          main_image_url: "/joseph.png",
          display_order: 2,
          status: "published",
        },
        {
          title: "Project Management & Site Supervision",
          slug: "project-management-site-supervision",
          tag: "Seamless Execution From Design to Completion",
          short_description:
            "A successful project requires more than great design—it demands careful coordination and execution. Our project management and site supervision services ensure that every stage of construction is carried out with accuracy, quality, and efficiency. We oversee consultants, contractors, vendors, budgets, timelines, and quality control, providing clients with a streamlined and transparent process from groundbreaking to final handover.",
          full_description:
            "A successful project requires more than great design—it demands careful coordination and execution. Our project management and site supervision services ensure that every stage of construction is carried out with accuracy, quality, and efficiency. We oversee consultants, contractors, vendors, budgets, timelines, and quality control, providing clients with a streamlined and transparent process from groundbreaking to final handover.",
          main_image_url: "/unnikrishnan.png",
          display_order: 3,
          status: "published",
        },
      ];
      const { error } = await supabase
        .from("services")
        .upsert(rows, { onConflict: "slug" });
      if (error) throw error;
      setToast({ type: "success", text: "Imported all 4 existing services." });
      loadServices();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import services.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Services</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Manage studio disciplines, descriptions, images, and publication status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...emptyService, display_order: services.length })}
          className="px-4 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-sm font-semibold flex items-center gap-2 transition w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F7] border-b border-black/5">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#8A8A8A]">
                    Loading services...
                  </td>
                </tr>
              ) : services.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#8A8A8A] space-y-3">
                    <p>No services added in Supabase yet.</p>
                    <button
                      type="button"
                      onClick={handleSeedDefaultServices}
                      disabled={saving}
                      className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
                    >
                      {saving ? "Importing..." : "Import Existing 4 Services"}
                    </button>
                  </td>
                </tr>
              ) : (
                services.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-[#FAF9F7]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded overflow-hidden bg-[#EAE8E4] shrink-0">
                          {s.main_image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={s.main_image_url} alt={s.title} className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <span className="font-medium text-[#111111]">{s.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#6A6A6A]">{s.slug}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveOrder(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => moveOrder(idx, 1)} disabled={idx === services.length - 1} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(s)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                          s.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {s.status}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button type="button" onClick={() => setEditing({ ...s })} className="p-2 rounded-lg text-[#4A4A4A] hover:bg-black/5">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(s)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-[#111111]">
                {editing.id ? "Edit Service" : "Add Service"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Service Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        title: e.target.value,
                        slug: editing.id ? editing.slug : slugify(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.slug || ""}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Tag / Subtitle
                </label>
                <input
                  type="text"
                  value={editing.tag || ""}
                  onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                  placeholder="Residential · Commercial · Hospitality"
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                />
              </div>

              <ImageUploadField
                label="Main Image"
                value={editing.main_image_url || ""}
                onChange={(url) => setEditing({ ...editing, main_image_url: url })}
                folder="services"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={editing.short_description || ""}
                  onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Full Description
                </label>
                <textarea
                  rows={4}
                  value={editing.full_description || ""}
                  onChange={(e) => setEditing({ ...editing, full_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Status
                  </label>
                  <select
                    value={editing.status || "published"}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as "draft" | "published" })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-black/15 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Service"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
