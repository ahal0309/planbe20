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
  Download,
  Mail,
  Phone,
  ExternalLink,
} from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { JobRow, JobApplicationRow } from "@/lib/cms/types";

const emptyJob: Partial<JobRow> = {
  title: "",
  category: "ARCHITECTURE",
  location: "COCHIN, KERALA",
  employment_type: "FULL TIME",
  description: "",
  display_order: 0,
  is_active: true,
};

const defaultJobsSeed = [
  {
    category: "ARCHITECTURE",
    title: "Architect",
    location: "COCHIN, KERALA",
    employment_type: "FULL TIME",
    description:
      "Junior Architect (0-2 Years Experience). We are seeking a passionate and detail-oriented architect with 0-2 years of experience to join our studio. The ideal candidate should have a strong design sensibility, proficiency in AutoCAD, SketchUp, Lumion & D5, and a desire to contribute to the design and delivery of high-end projects.",
    display_order: 0,
    is_active: true,
  },
  {
    category: "ARCHITECTURE",
    title: "Architectural Draftsman",
    location: "COCHIN / DUBAI",
    employment_type: "FULL TIME",
    description:
      "Architectural Draftsman. We are looking for a skilled and detail-oriented Architectural Draftsman to join our team. The ideal candidate should be proficient in AutoCAD, possess a strong understanding of architectural drawings and construction detailing, and be able to produce accurate working drawings for high-end projects. Experience in coordinating with architects and consultants is an advantage.",
    display_order: 1,
    is_active: true,
  },
  {
    category: "INTERIOR DESIGN",
    title: "Interior Designer",
    location: "COCHIN, KERALA",
    employment_type: "FULL TIME",
    description:
      "Bespoke Interior Designer with expertise in residential and commercial space planning, material selection, moodboards, 3D visualization, and site execution.",
    display_order: 2,
    is_active: true,
  },
];

export default function CareersCmsPage() {
  const [tab, setTab] = useState<"jobs" | "applications">("jobs");
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [applications, setApplications] = useState<JobApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<JobRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "job" | "app"; id: string; label: string } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadAll = async () => {
    const supabase = createClient();
    const [jobsRes, appsRes] = await Promise.all([
      supabase.from("jobs").select("*").order("display_order", { ascending: true }),
      supabase.from("job_applications").select("*").order("created_at", { ascending: false }),
    ]);
    if (jobsRes.data) setJobs(jobsRes.data as JobRow[]);
    if (appsRes.data) setApplications(appsRes.data as JobApplicationRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSeedJobs = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("jobs").insert(defaultJobsSeed);
      if (error) throw error;
      setToast({ type: "success", text: "Imported all 3 existing open roles." });
      loadAll();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import jobs. Run 004_jobs_and_applications.sql first.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.title || !editing?.description) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        title: editing.title.trim(),
        category: (editing.category || "ARCHITECTURE").trim().toUpperCase(),
        location: (editing.location || "COCHIN, KERALA").trim().toUpperCase(),
        employment_type: (editing.employment_type || "FULL TIME").trim().toUpperCase(),
        description: editing.description.trim(),
        display_order: editing.display_order ?? jobs.length,
        is_active: editing.is_active ?? true,
      };
      const { error } = editing.id
        ? await supabase.from("jobs").update(payload).eq("id", editing.id)
        : await supabase.from("jobs").insert(payload);

      if (error) throw error;
      setToast({ type: "success", text: editing.id ? "Job updated." : "Job added." });
      setEditing(null);
      loadAll();
    } catch (err) {
      setToast({ type: "error", text: err instanceof Error ? err.message : "Failed to save job." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const table = deleteTarget.type === "job" ? "jobs" : "job_applications";
    const { error } = await supabase.from(table).delete().eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "Deleted successfully." });
      loadAll();
    }
    setDeleteTarget(null);
  };

  const moveJob = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= jobs.length) return;
    const a = jobs[idx];
    const b = jobs[swapIdx];
    const supabase = createClient();
    await Promise.all([
      supabase.from("jobs").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("jobs").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    loadAll();
  };

  const toggleJobActive = async (job: JobRow) => {
    const supabase = createClient();
    await supabase.from("jobs").update({ is_active: !job.is_active }).eq("id", job.id);
    loadAll();
  };

  const updateAppStatus = async (id: string, status: JobApplicationRow["status"]) => {
    const supabase = createClient();
    const { error } = await supabase.from("job_applications").update({ status }).eq("id", id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      setToast({ type: "success", text: `Application marked as ${status}.` });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Careers / Jobs</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Manage open roles and review submitted candidate applications & CVs.
          </p>
        </div>
        {tab === "jobs" && (
          <button
            type="button"
            onClick={() => setEditing({ ...emptyJob, display_order: jobs.length })}
            className="px-4 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-sm font-semibold flex items-center gap-2 transition w-fit"
          >
            <Plus className="w-4 h-4" />
            Add Job Role
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-black/10">
        <button
          type="button"
          onClick={() => setTab("jobs")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
            tab === "jobs"
              ? "border-[#5A3728] text-[#5A3728]"
              : "border-transparent text-[#6A6A6A] hover:text-[#111111]"
          }`}
        >
          Open Roles ({jobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("applications")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
            tab === "applications"
              ? "border-[#5A3728] text-[#5A3728]"
              : "border-transparent text-[#6A6A6A] hover:text-[#111111]"
          }`}
        >
          Applications ({applications.length})
        </button>
      </div>

      {tab === "jobs" ? (
        <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF9F7] border-b border-black/5">
                <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-[#8A8A8A]">
                      Loading jobs...
                    </td>
                  </tr>
                ) : jobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#8A8A8A] space-y-3">
                      <p>No jobs in Supabase yet.</p>
                      <button
                        type="button"
                        onClick={handleSeedJobs}
                        disabled={saving}
                        className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
                      >
                        {saving ? "Importing..." : "Import Existing 3 Roles"}
                      </button>
                    </td>
                  </tr>
                ) : (
                  jobs.map((job, idx) => (
                    <tr key={job.id} className="hover:bg-[#FAF9F7]/60">
                      <td className="px-5 py-3.5 font-medium text-[#111111]">{job.title}</td>
                      <td className="px-5 py-3.5 text-xs font-mono text-[#5A5A5A]">{job.category}</td>
                      <td className="px-5 py-3.5 text-xs text-[#5A5A5A]">{job.location}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1">
                          <button type="button" onClick={() => moveJob(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button type="button" onClick={() => moveJob(idx, 1)} disabled={idx === jobs.length - 1} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleJobActive(job)}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                            job.is_active ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {job.is_active ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => setEditing({ ...job })} className="p-2 rounded-lg text-[#4A4A4A] hover:bg-black/5">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ type: "job", id: job.id, label: job.title })}
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          >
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
      ) : (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="bg-white border border-black/10 rounded-xl p-10 text-center text-sm text-[#8A8A8A]">
              No job applications received yet.
            </div>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="bg-white border border-black/10 rounded-xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl text-[#111111]">{app.full_name}</h3>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#5A3728] mt-0.5">
                      {app.job_title} · {new Date(app.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateAppStatus(app.id, e.target.value as JobApplicationRow["status"])
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-black/15 text-xs font-medium"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ type: "app", id: app.id, label: app.full_name })}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <a href={`mailto:${app.email}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F3EF] hover:bg-[#EAE6DF]">
                    <Mail className="w-3.5 h-3.5 text-[#5A3728]" /> {app.email}
                  </a>
                  {app.phone && (
                    <a href={`tel:${app.phone}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F3EF] hover:bg-[#EAE6DF]">
                      <Phone className="w-3.5 h-3.5 text-[#5A3728]" /> {app.phone}
                    </a>
                  )}
                  {app.portfolio_url && (
                    <a href={app.portfolio_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F3EF] hover:bg-[#EAE6DF]">
                      <ExternalLink className="w-3.5 h-3.5 text-[#5A3728]" /> Portfolio
                    </a>
                  )}
                  {app.cv_url && (
                    <a href={app.cv_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5A3728] text-white font-semibold hover:bg-[#472B20]">
                      <Download className="w-3.5 h-3.5" /> Download CV
                    </a>
                  )}
                </div>

                {app.cover_letter && (
                  <p className="text-sm text-[#4A4A4A] bg-[#FAF9F7] p-3 rounded-lg border border-black/5 whitespace-pre-wrap">
                    {app.cover_letter}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Job Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-[#111111]">
                {editing.id ? "Edit Job Role" : "Add Job Role"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJob} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Job Title
                </label>
                <input
                  type="text"
                  required
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="Architect"
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editing.category || ""}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    placeholder="ARCHITECTURE"
                    className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editing.location || ""}
                    onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                    placeholder="COCHIN, KERALA"
                    className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Type
                  </label>
                  <input
                    type="text"
                    value={editing.employment_type || ""}
                    onChange={(e) => setEditing({ ...editing, employment_type: e.target.value })}
                    placeholder="FULL TIME"
                    className="w-full px-3 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Job Description
                </label>
                <textarea
                  rows={5}
                  required
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.is_active ?? true}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                  className="rounded border-black/20 text-[#5A3728]"
                />
                <span>Active (visible on Contact page)</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-black/15 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#5A3728] text-white text-sm font-semibold flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={deleteTarget?.type === "job" ? "Delete Job Role" : "Delete Application"}
        description={`Are you sure you want to delete "${deleteTarget?.label}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
