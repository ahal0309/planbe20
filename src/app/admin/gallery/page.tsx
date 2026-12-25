"use client";

import React, { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { uploadCmsFile } from "@/lib/cms/storage";
import {
  GALLERY_CATEGORIES,
  getYouTubeEmbedUrl,
  getYouTubeId,
  isVideoUrl,
} from "@/lib/cms/media";
import {
  Upload,
  Trash2,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Video,
  X,
} from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { ProjectImageRow, ProjectRow } from "@/lib/cms/types";

const defaultGallerySeed = [
  { image_url: "/villa-sereno.jpg", alt_text: "Villa Sereno", category: "Residential" },
  { image_url: "/glass-house.jpg", alt_text: "Office Complex", category: "Commercial" },
  { image_url: "/3-trees-banner.jpg", alt_text: "Modern Living", category: "Interior" },
  { image_url: "/entrance-01.jpg", alt_text: "Entrance 3D", category: "3d Visualisation" },
  { image_url: "/ochre-5.jpg", alt_text: "Nature's Edge", category: "Residential" },
  { image_url: "/sample-video.mp4", alt_text: "Project Overview", category: "Videos" },
  { image_url: "/projects-hero.jpg", alt_text: "Virtual Tour", category: "Walkthrough" },
];

export default function GalleryCmsPage() {
  const [images, setImages] = useState<ProjectImageRow[]>([]);
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [uploadCategory, setUploadCategory] = useState<string>("Residential");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoCategory, setVideoCategory] = useState("Videos");
  const [videoProjectId, setVideoProjectId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProjectImageRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    const supabase = createClient();
    const [imgRes, projRes] = await Promise.all([
      supabase.from("project_images").select("*").order("display_order", { ascending: true }),
      supabase.from("projects").select("*").order("title"),
    ]);
    if (imgRes.data) setImages(imgRes.data as ProjectImageRow[]);
    if (projRes.data) setProjects(projRes.data as ProjectRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSeedDefault = async () => {
    setUploading(true);
    try {
      const supabase = createClient();
      const rows = defaultGallerySeed.map((item, idx) => ({
        project_id: null,
        image_url: item.image_url,
        alt_text: item.alt_text,
        category: item.category,
        display_order: idx,
      }));
      const { error } = await supabase.from("project_images").insert(rows);
      if (error) throw error;
      setToast({ type: "success", text: "Imported existing website gallery items." });
      loadData();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import gallery.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const urls = await Promise.all(files.map((f) => uploadCmsFile(f, "gallery")));
      const rows = urls.map((url, idx) => ({
        project_id: selectedProjectId || null,
        image_url: url,
        alt_text: files[idx].name.replace(/\.[^/.]+$/, ""),
        category: uploadCategory,
        display_order: images.length + idx,
      }));
      const { error } = await supabase.from("project_images").insert(rows);
      if (error) throw error;
      setToast({ type: "success", text: `Uploaded ${urls.length} item(s) to gallery.` });
      loadData();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadCmsFile(file, "videos");
      setVideoUrl(url);
      if (!videoTitle) setVideoTitle(file.name.replace(/\.[^/.]+$/, ""));
      setToast({ type: "success", text: "Video uploaded. Click Save to add to gallery." });
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Video upload failed.",
      });
    } finally {
      setUploading(false);
      if (videoFileRef.current) videoFileRef.current.value = "";
    }
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoUrl.trim()) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("project_images").insert({
        project_id: videoProjectId || null,
        image_url: videoUrl.trim(),
        alt_text: videoTitle.trim() || "Video",
        category: videoCategory,
        display_order: images.length,
      });
      if (error) throw error;
      setToast({ type: "success", text: "Video / Walkthrough added to gallery." });
      setVideoModalOpen(false);
      setVideoUrl("");
      setVideoTitle("");
      setVideoProjectId("");
      loadData();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save video.",
      });
    } finally {
      setUploading(false);
    }
  };

  const updateImage = async (id: string, patch: Partial<ProjectImageRow>) => {
    const supabase = createClient();
    const { error } = await supabase.from("project_images").update(patch).eq("id", id);
    if (error) setToast({ type: "error", text: error.message });
    else setImages((prev) => prev.map((img) => (img.id === id ? { ...img, ...patch } : img)));
  };

  const moveImage = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= filtered.length) return;
    const a = filtered[idx];
    const b = filtered[swapIdx];
    const supabase = createClient();
    await Promise.all([
      supabase.from("project_images").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("project_images").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    loadData();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase.from("project_images").delete().eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "Item deleted." });
      loadData();
    }
    setDeleteTarget(null);
  };

  const filtered = images.filter(
    (img) =>
      activeCategory === "All" ||
      (img.category || "Residential").toLowerCase() === activeCategory.toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Gallery Management</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Upload images, videos, or YouTube walkthrough links and filter by category.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white border border-black/15 text-xs"
          >
            {GALLERY_CATEGORIES.filter((c) => c !== "All").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white border border-black/15 text-xs"
          >
            <option value="">Unlinked / General</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            className="px-3.5 py-2 rounded-lg border border-[#5A3728]/30 text-[#5A3728] hover:bg-[#5A3728]/10 text-xs font-semibold flex items-center gap-1.5"
          >
            <Video className="w-4 h-4" />
            Add Video / YouTube
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Upload Images
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {GALLERY_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border transition ${
              activeCategory === category
                ? "bg-[#5A3728] text-white border-[#5A3728]"
                : "bg-white text-[#4A4A4A] border-black/15 hover:border-[#5A3728]/50"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[#8A8A8A] bg-white rounded-xl border border-black/10">
          Loading gallery...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center text-sm text-[#8A8A8A] bg-white rounded-xl border border-black/10 space-y-3">
          <p>
            {images.length === 0
              ? "No items in the gallery yet."
              : `No items found in "${activeCategory}".`}
          </p>
          {images.length === 0 && (
            <button
              type="button"
              onClick={handleSeedDefault}
              disabled={uploading}
              className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
            >
              {uploading ? "Importing..." : "Import Existing Website Gallery"}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((img, idx) => {
            const ytEmbed = getYouTubeEmbedUrl(img.image_url);
            const isVid = isVideoUrl(img.image_url);
            return (
              <div key={img.id} className="bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#EAE8E4] relative">
                  {ytEmbed ? (
                    <iframe
                      src={ytEmbed}
                      title={img.alt_text || "Video"}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : isVid ? (
                    <video src={img.image_url} controls className="w-full h-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img.image_url} alt={img.alt_text || ""} className="w-full h-full object-cover" />
                  )}
                  {getYouTubeId(img.image_url) && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-semibold uppercase">
                      YouTube
                    </span>
                  )}
                </div>
                <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={img.alt_text || ""}
                      onChange={(e) => updateImage(img.id, { alt_text: e.target.value })}
                      placeholder="Title / Alt text..."
                      className="w-full px-2.5 py-1.5 rounded border border-black/10 text-xs"
                    />
                    <select
                      value={img.category || "Residential"}
                      onChange={(e) => updateImage(img.id, { category: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-black/10 text-xs"
                    >
                      {GALLERY_CATEGORIES.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={img.project_id || ""}
                      onChange={(e) =>
                        updateImage(img.id, { project_id: e.target.value || null })
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-black/10 text-xs"
                    >
                      <option value="">No project linked</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-black/5">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30">
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => moveImage(idx, 1)} disabled={idx === filtered.length - 1} className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(img)}
                      className="p-1.5 rounded text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Video / YouTube Link Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl text-[#111111]">Add Video / YouTube Link</h2>
              <button type="button" onClick={() => setVideoModalOpen(false)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  YouTube URL or Video File URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1 px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => videoFileRef.current?.click()}
                    disabled={uploading}
                    className="px-3 py-2 rounded-lg border border-[#5A3728]/30 text-[#5A3728] text-xs font-semibold shrink-0"
                  >
                    Upload MP4
                  </button>
                  <input
                    ref={videoFileRef}
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Category
                </label>
                <select
                  value={videoCategory}
                  onChange={(e) => setVideoCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
                >
                  <option value="Videos">Videos</option>
                  <option value="Walkthrough">Walkthrough</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Interior">Interior</option>
                  <option value="3d Visualisation">3d Visualisation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Label (Internal Only)
                </label>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="Walkthrough Tour"
                  className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Link to Project (Optional)
                </label>
                <select
                  value={videoProjectId}
                  onChange={(e) => setVideoProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
                >
                  <option value="">No project linked</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-black/5">
                <button type="button" onClick={() => setVideoModalOpen(false)} className="px-4 py-2 rounded-lg border border-black/15 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={uploading} className="px-5 py-2 rounded-lg bg-[#5A3728] text-white text-sm font-semibold">
                  {uploading ? "Saving..." : "Save Video"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Gallery Item"
        description="Are you sure you want to remove this item from the gallery?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
