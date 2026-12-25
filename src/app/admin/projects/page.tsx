"use client";

import React, { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { uploadCmsFile } from "@/lib/cms/storage";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  Star,
  Upload,
  ArrowLeft,
  ArrowRight,
  Search,
  Check,
} from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import { slugify, type ProjectRow, type ProjectImageRow } from "@/lib/cms/types";
import { projectsData as defaultProjectsData } from "@/data/projects";

const CATEGORIES = [
  "RESIDENTIAL",
  "COMMERCIAL",
  "INTERIOR",
  "HOSPITALITY",
  "INSTITUTIONAL",
  "LANDSCAPE",
];

const emptyProject: Partial<ProjectRow> = {
  title: "",
  slug: "",
  category: "RESIDENTIAL",
  location: "",
  completion_year: new Date().getFullYear().toString(),
  short_description: "",
  full_description: "",
  challenge: "",
  approach: "",
  solution: "",
  cover_image_url: "",
  is_featured: false,
  display_order: 0,
  status: "draft",
  seo_title: "",
  seo_description: "",
};

export default function ProjectsCmsPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [editing, setEditing] = useState<Partial<ProjectRow> | null>(null);
  const [gallery, setGallery] = useState<Partial<ProjectImageRow>[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const multiInputRef = useRef<HTMLInputElement>(null);

  const loadProjects = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true });
    if (data) setProjects(data as ProjectRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const openCreate = () => {
    setEditing({ ...emptyProject, display_order: projects.length });
    setGallery([]);
  };

  const openEdit = async (project: ProjectRow) => {
    setEditing({ ...project });
    const supabase = createClient();
    const { data } = await supabase
      .from("project_images")
      .select("*")
      .eq("project_id", project.id)
      .order("display_order", { ascending: true });
    setGallery((data as ProjectImageRow[]) || []);
  };

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    try {
      const urls = await Promise.all(
        files.map((file) => uploadCmsFile(file, "projects"))
      );
      const added = urls.map((url, idx) => ({
        image_url: url,
        alt_text: editing?.title || "Project image",
        category: editing?.category || "Residential",
        display_order: gallery.length + idx,
      }));
      setGallery((prev) => [...prev, ...added]);
      if (!editing?.cover_image_url && urls[0]) {
        setEditing((prev) => (prev ? { ...prev, cover_image_url: urls[0] } : prev));
      }
      setToast({ type: "success", text: `Uploaded ${urls.length} image(s).` });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to upload images.",
      });
    } finally {
      setUploadingGallery(false);
      if (multiInputRef.current) multiInputRef.current.value = "";
    }
  };

  const removeGalleryImage = (idx: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveGalleryImage = (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[swapIdx];
      next[swapIdx] = temp;
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        title: editing.title.trim(),
        slug: (editing.slug || slugify(editing.title)).trim(),
        category: editing.category || "RESIDENTIAL",
        location: editing.location || null,
        completion_year: editing.completion_year || null,
        short_description: editing.short_description || null,
        full_description: editing.full_description || null,
        challenge: editing.challenge || null,
        approach: editing.approach || null,
        solution: editing.solution || null,
        cover_image_url: editing.cover_image_url || gallery[0]?.image_url || null,
        is_featured: editing.is_featured ?? false,
        display_order: editing.display_order ?? 0,
        status: editing.status || "draft",
        seo_title: editing.seo_title || null,
        seo_description: editing.seo_description || null,
      };

      let projectId = editing.id;
      if (projectId) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", projectId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("projects")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        projectId = data.id;
      }

      // Sync project_images
      if (projectId) {
        await supabase.from("project_images").delete().eq("project_id", projectId);
        if (gallery.length > 0) {
          const rows = gallery
            .filter((img) => img.image_url)
            .map((img, i) => ({
              project_id: projectId,
              image_url: img.image_url!,
              alt_text: img.alt_text || payload.title,
              category: payload.category,
              display_order: i,
            }));
          if (rows.length > 0) {
            const { error: imgErr } = await supabase.from("project_images").insert(rows);
            if (imgErr) throw imgErr;
          }
        }
      }

      setToast({
        type: "success",
        text: editing.id ? "Project updated successfully." : "Project created successfully.",
      });
      setEditing(null);
      loadProjects();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save project.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase.from("projects").delete().eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "Project deleted." });
      loadProjects();
    }
    setDeleteTarget(null);
  };

  const toggleFeatured = async (p: ProjectRow) => {
    const supabase = createClient();
    await supabase.from("projects").update({ is_featured: !p.is_featured }).eq("id", p.id);
    loadProjects();
  };

  const toggleStatus = async (p: ProjectRow) => {
    const supabase = createClient();
    const next = p.status === "published" ? "draft" : "published";
    await supabase.from("projects").update({ status: next }).eq("id", p.id);
    loadProjects();
  };

  const handleSeedDefaultProjects = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const list = Object.values(defaultProjectsData);
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const { data: inserted, error } = await supabase
          .from("projects")
          .upsert(
            {
              title: p.title,
              slug: p.slug,
              category: p.category,
              location: p.location,
              completion_year: p.year,
              short_description: p.overviewDescription,
              full_description: p.overviewDescription,
              challenge: p.challenge,
              approach: p.approach,
              solution: p.solution,
              cover_image_url: p.heroImage,
              is_featured: i < 3,
              display_order: i,
              status: "published",
            },
            { onConflict: "slug" }
          )
          .select("id")
          .single();

        if (error) throw error;

        if (inserted?.id) {
          await supabase.from("project_images").delete().eq("project_id", inserted.id);
          const galleryUrls = p.galleryImages && p.galleryImages.length > 0 ? p.galleryImages : [p.heroImage];
          const imgRows = galleryUrls.map((url, idx) => ({
            project_id: inserted.id,
            image_url: url,
            alt_text: `${p.title} - ${idx + 1}`,
            category: p.category,
            display_order: idx,
          }));
          const { error: imgErr } = await supabase.from("project_images").insert(imgRows);
          if (imgErr) throw imgErr;
        }
      }
      setToast({ type: "success", text: `Imported all ${list.length} existing projects and their gallery images.` });
      loadProjects();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import projects.",
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.location || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Projects CMS</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Create, edit, upload multi-image galleries, and publish dynamic project pages.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-sm font-semibold flex items-center gap-2 transition w-fit"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 rounded-lg bg-white border border-black/15 text-sm w-fit"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F7] border-b border-black/5">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                <th className="px-5 py-3.5">Project</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Year</th>
                <th className="px-5 py-3.5">Featured</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-[#8A8A8A]">
                    Loading projects...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#8A8A8A] space-y-3">
                    <p>No projects found in Supabase yet.</p>
                    {projects.length === 0 && (
                      <button
                        type="button"
                        onClick={handleSeedDefaultProjects}
                        disabled={saving}
                        className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
                      >
                        {saving ? "Importing..." : "Import Existing 5 Projects"}
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F7]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded overflow-hidden bg-[#EAE8E4] shrink-0">
                          {p.cover_image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.cover_image_url} alt={p.title} className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-medium text-[#111111]">{p.title}</p>
                          <p className="text-xs text-[#7A7A7A]">{p.location || p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-[#5A5A5A]">{p.category}</td>
                    <td className="px-5 py-3.5 text-[#5A5A5A]">{p.completion_year || "—"}</td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        className={`p-1.5 rounded-full transition ${
                          p.is_featured ? "text-amber-500 bg-amber-50" : "text-[#C0C0C0] hover:text-amber-400"
                        }`}
                        aria-label="Toggle featured"
                      >
                        <Star className="w-4 h-4" fill={p.is_featured ? "currentColor" : "none"} />
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(p)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                          p.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {p.status}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button type="button" onClick={() => openEdit(p)} className="p-2 rounded-lg text-[#4A4A4A] hover:bg-black/5">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(p)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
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

      {/* Create / Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl text-[#111111]">
                {editing.id ? "Edit Project" : "Create New Project"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Project Title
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
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Project Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.slug || ""}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Category
                  </label>
                  <select
                    value={editing.category || "RESIDENTIAL"}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                      Location
                    </label>
                    <input
                      type="text"
                      value={editing.location || ""}
                      onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                      placeholder="Kochi, Kerala"
                      className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                      Year
                    </label>
                    <input
                      type="text"
                      value={editing.completion_year || ""}
                      onChange={(e) => setEditing({ ...editing, completion_year: e.target.value })}
                      placeholder="2025"
                      className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={editing.short_description || ""}
                  onChange={(e) => setEditing({ ...editing, short_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Full Project Description
                </label>
                <textarea
                  rows={3}
                  value={editing.full_description || ""}
                  onChange={(e) => setEditing({ ...editing, full_description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Challenge
                  </label>
                  <textarea rows={2} value={editing.challenge || ""} onChange={(e) => setEditing({ ...editing, challenge: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Approach
                  </label>
                  <textarea rows={2} value={editing.approach || ""} onChange={(e) => setEditing({ ...editing, approach: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Solution
                  </label>
                  <textarea rows={2} value={editing.solution || ""} onChange={(e) => setEditing({ ...editing, solution: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm" />
                </div>
              </div>

              {/* Cover Image */}
              <ImageUploadField
                label="Cover Image"
                value={editing.cover_image_url || ""}
                onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
                folder="projects"
              />

              {/* Multi-Image Gallery */}
              <div className="space-y-3 p-4 rounded-xl bg-[#FAF9F7] border border-black/5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4A4A4A]">
                      Project Gallery Images ({gallery.length})
                    </h3>
                    <p className="text-xs text-[#7A7A7A]">
                      Upload multiple images, reorder them, or click &ldquo;Set Cover&rdquo;.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => multiInputRef.current?.click()}
                    disabled={uploadingGallery}
                    className="px-3.5 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {uploadingGallery ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    Upload Multiple
                  </button>
                  <input
                    ref={multiInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiUpload}
                    className="hidden"
                  />
                </div>

                {gallery.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                    {gallery.map((img, idx) => {
                      const isCover = img.image_url === editing.cover_image_url;
                      return (
                        <div
                          key={`${img.image_url}-${idx}`}
                          className={`relative rounded-lg overflow-hidden border bg-white ${
                            isCover ? "border-[#5A3728] ring-2 ring-[#5A3728]/30" : "border-black/10"
                          }`}
                        >
                          <div className="aspect-[4/3] bg-[#EAE8E4]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.image_url} alt={img.alt_text || ""} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-1.5 flex items-center justify-between gap-1 bg-white">
                            <div className="flex items-center gap-0.5">
                              <button type="button" onClick={() => moveGalleryImage(idx, -1)} disabled={idx === 0} className="p-1 hover:bg-black/5 rounded disabled:opacity-30">
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                              <button type="button" onClick={() => moveGalleryImage(idx, 1)} disabled={idx === gallery.length - 1} className="p-1 hover:bg-black/5 rounded disabled:opacity-30">
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setEditing({ ...editing, cover_image_url: img.image_url })}
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                                isCover ? "bg-[#5A3728] text-white" : "bg-black/5 text-[#4A4A4A] hover:bg-black/10"
                              }`}
                            >
                              {isCover && <Check className="w-2.5 h-2.5" />}
                              Cover
                            </button>
                            <button type="button" onClick={() => removeGalleryImage(idx)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SEO & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    SEO Title
                  </label>
                  <input type="text" value={editing.seo_title || ""} onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Status
                  </label>
                  <select
                    value={editing.status || "draft"}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as "draft" | "published" })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  SEO Description
                </label>
                <textarea rows={2} value={editing.seo_description || ""} onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm" />
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.is_featured ?? false}
                  onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                  className="rounded border-black/20 text-[#5A3728]"
                />
                <span>Featured Project</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-black/15 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}" and all its gallery images?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
