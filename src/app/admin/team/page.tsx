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
  Search,
} from "lucide-react";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import { slugify, type TeamMemberRow } from "@/lib/cms/types";
import { teamMembers as defaultTeamMembers } from "@/data/team";

const emptyMember: Partial<TeamMemberRow> = {
  full_name: "",
  slug: "",
  designation: "",
  company: "Plan Be Design Studio",
  photo_url: "",
  short_bio: "",
  highlights: [],
  profile_paragraphs: [],
  display_order: 0,
  is_active: true,
};

export default function TeamCmsPage() {
  const [members, setMembers] = useState<TeamMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partial<TeamMemberRow> | null>(null);
  const [highlightsText, setHighlightsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamMemberRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadMembers = async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("display_order", { ascending: true });
    if (!error && data) setMembers(data as TeamMemberRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const openCreate = () => {
    setEditing({ ...emptyMember, display_order: members.length });
    setHighlightsText("");
  };

  const openEdit = (m: TeamMemberRow) => {
    setEditing({ ...m });
    setHighlightsText((m.highlights || []).join("\n"));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.full_name || !editing?.designation) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        full_name: editing.full_name.trim(),
        slug: (editing.slug || slugify(editing.full_name)).trim(),
        designation: editing.designation.trim(),
        company: editing.company || "Plan Be Design Studio",
        photo_url: editing.photo_url || null,
        short_bio: editing.short_bio || null,
        highlights: highlightsText
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        profile_paragraphs: editing.short_bio
          ? editing.short_bio
              .split(/\n{2,}/)
              .map((p) => p.trim())
              .filter(Boolean)
          : [],
        display_order: editing.display_order ?? 0,
        is_active: editing.is_active ?? true,
      };

      const { error } = editing.id
        ? await supabase.from("team_members").update(payload).eq("id", editing.id)
        : await supabase.from("team_members").insert(payload);

      if (error) throw error;
      setToast({
        type: "success",
        text: editing.id ? "Team member updated." : "Team member added.",
      });
      setEditing(null);
      loadMembers();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save team member.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase.from("team_members").delete().eq("id", deleteTarget.id);
    if (error) {
      setToast({ type: "error", text: error.message });
    } else {
      setToast({ type: "success", text: "Team member deleted." });
      loadMembers();
    }
    setDeleteTarget(null);
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= members.length) return;
    const a = members[idx];
    const b = members[swapIdx];
    const supabase = createClient();
    await Promise.all([
      supabase.from("team_members").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("team_members").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    loadMembers();
  };

  const toggleActive = async (m: TeamMemberRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("team_members")
      .update({ is_active: !m.is_active })
      .eq("id", m.id);
    if (error) setToast({ type: "error", text: error.message });
    else loadMembers();
  };

  const handleSeedDefaultTeam = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const rows = defaultTeamMembers.map((m, idx) => ({
        slug: m.slug,
        full_name: m.name,
        designation: m.role,
        company: m.company,
        photo_url: m.image || null,
        short_bio: m.profile.join("\n\n"),
        highlights: m.highlights,
        profile_paragraphs: m.profile,
        display_order: idx,
        is_active: true,
      }));
      const { error } = await supabase
        .from("team_members")
        .upsert(rows, { onConflict: "slug" });
      if (error) throw error;
      setToast({ type: "success", text: "Imported all 6 existing team members." });
      loadMembers();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import team members.",
      });
    } finally {
      setSaving(false);
    }
  };

  const filtered = members.filter(
    (m) =>
      m.full_name.toLowerCase().includes(search.toLowerCase()) ||
      m.designation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Team Members</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Add, edit, reorder, and publish studio team profiles.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-sm font-semibold flex items-center gap-2 transition w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search team members..."
          className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F7] border-b border-black/5">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">Designation</th>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#8A8A8A]">
                    Loading team members...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#8A8A8A] space-y-3">
                    <p>No team members in Supabase yet.</p>
                    {members.length === 0 && (
                      <button
                        type="button"
                        onClick={handleSeedDefaultTeam}
                        disabled={saving}
                        className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
                      >
                        {saving ? "Importing..." : "Import Existing 6 Team Members"}
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-[#FAF9F7]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EAE8E4] shrink-0">
                          {m.photo_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={m.photo_url} alt={m.full_name} className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <span className="font-medium text-[#111111]">{m.full_name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#5A5A5A]">{m.designation}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveOrder(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded hover:bg-black/5 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOrder(idx, 1)}
                          disabled={idx === filtered.length - 1}
                          className="p-1 rounded hover:bg-black/5 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(m)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                          m.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {m.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(m)}
                          className="p-2 rounded-lg text-[#4A4A4A] hover:bg-black/5"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(m)}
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

      {/* Modal Form */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-[#111111]">
                {editing.id ? "Edit Team Member" : "Add Team Member"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.full_name || ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        full_name: e.target.value,
                        slug: editing.id ? editing.slug : slugify(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Designation
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.designation || ""}
                    onChange={(e) => setEditing({ ...editing, designation: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Profile Photograph"
                value={editing.photo_url || ""}
                onChange={(url) => setEditing({ ...editing, photo_url: url })}
                folder="team"
              />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Short Biography
                </label>
                <textarea
                  rows={4}
                  value={editing.short_bio || ""}
                  onChange={(e) => setEditing({ ...editing, short_bio: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                />
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.is_active ?? true}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                  className="rounded border-black/20 text-[#5A3728]"
                />
                <span>Active (visible on public website)</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg border border-black/15 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Team Member"
        description={`Are you sure you want to delete "${deleteTarget?.full_name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
