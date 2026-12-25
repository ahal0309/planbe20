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
import type { ClientReviewRow } from "@/lib/cms/types";

const emptyReview: Partial<ClientReviewRow> = {
  client_name: "",
  role: "",
  review: "",
  image_url: "",
  display_order: 0,
  is_active: true,
};

export default function ReviewsCmsPage() {
  const [reviews, setReviews] = useState<ClientReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<ClientReviewRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClientReviewRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadReviews = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("client_reviews")
      .select("*")
      .order("display_order", { ascending: true });
    if (data) setReviews(data as ClientReviewRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.client_name || !editing?.role || !editing?.review) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        client_name: editing.client_name.trim(),
        role: editing.role.trim(),
        review: editing.review.trim(),
        image_url: editing.image_url || null,
        display_order: editing.display_order ?? 0,
        is_active: editing.is_active ?? true,
      };

      const { error } = editing.id
        ? await supabase.from("client_reviews").update(payload).eq("id", editing.id)
        : await supabase.from("client_reviews").insert(payload);

      if (error) throw error;
      setToast({
        type: "success",
        text: editing.id ? "Review updated." : "Review added.",
      });
      setEditing(null);
      loadReviews();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save review.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("client_reviews")
      .delete()
      .eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "Review deleted." });
      loadReviews();
    }
    setDeleteTarget(null);
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= reviews.length) return;
    const a = reviews[idx];
    const b = reviews[swapIdx];
    const supabase = createClient();
    await Promise.all([
      supabase.from("client_reviews").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("client_reviews").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    loadReviews();
  };

  const toggleActive = async (r: ClientReviewRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("client_reviews")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);
    if (error) setToast({ type: "error", text: error.message });
    else loadReviews();
  };

  const handleSeedDefaultReviews = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const rows = [
        {
          client_name: "John Doe",
          role: "Residence Owner",
          review:
            "Working with Plan Be was an absolute pleasure. They understood our vision perfectly and transformed our ideas into a beautiful, functional home that we love.",
          image_url: null,
          display_order: 0,
          is_active: true,
        },
        {
          client_name: "Sarah Smith",
          role: "Commercial Project",
          review:
            "The team's attention to detail and commitment to quality is unmatched. The spaces they create are not just visually stunning but deeply rooted in context and craftsmanship.",
          image_url: null,
          display_order: 1,
          is_active: true,
        },
        {
          client_name: "Michael Brown",
          role: "Interior Design Client",
          review:
            "From the first meeting to the final handover, the entire process was seamless. They brought our dream space to life with such clarity and purpose.",
          image_url: null,
          display_order: 2,
          is_active: true,
        },
      ];
      const { error } = await supabase.from("client_reviews").insert(rows);
      if (error) throw error;
      setToast({ type: "success", text: "Imported all 3 existing client reviews." });
      loadReviews();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import reviews.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">Client Reviews</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Add, edit, reorder, and publish testimonials displayed on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...emptyReview, display_order: reviews.length })}
          className="px-4 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-sm font-semibold flex items-center gap-2 transition w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Review
        </button>
      </div>

      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F7] border-b border-black/5">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Review</th>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#8A8A8A]">
                    Loading client reviews...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[#8A8A8A] space-y-3">
                    <p>No client reviews added in Supabase yet.</p>
                    <button
                      type="button"
                      onClick={handleSeedDefaultReviews}
                      disabled={saving}
                      className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
                    >
                      {saving ? "Importing..." : "Import Existing 3 Client Reviews"}
                    </button>
                  </td>
                </tr>
              ) : (
                reviews.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-[#FAF9F7]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EAE8E4] shrink-0">
                          {r.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={r.image_url} alt={r.client_name} className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <div>
                          <p className="font-medium text-[#111111]">{r.client_name}</p>
                          <p className="text-xs text-[#7A7A7A]">{r.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#5A5A5A] max-w-md truncate">
                      &ldquo;{r.review}&rdquo;
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveOrder(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => moveOrder(idx, 1)} disabled={idx === reviews.length - 1} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(r)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                          r.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {r.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button type="button" onClick={() => setEditing({ ...r })} className="p-2 rounded-lg text-[#4A4A4A] hover:bg-black/5">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(r)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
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
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-[#111111]">
                {editing.id ? "Edit Client Review" : "Add Client Review"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.client_name || ""}
                    onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                    placeholder="Sarah Smith"
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                    Project / Role
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.role || ""}
                    onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                    placeholder="Residence Owner"
                    className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Review Quote
                </label>
                <textarea
                  rows={4}
                  required
                  value={editing.review || ""}
                  onChange={(e) => setEditing({ ...editing, review: e.target.value })}
                  placeholder="Write the client testimonial..."
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <ImageUploadField
                label="Client Photo (Optional)"
                value={editing.image_url || ""}
                onChange={(url) => setEditing({ ...editing, image_url: url })}
                folder="reviews"
              />

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.is_active ?? true}
                  onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
                  className="rounded border-black/20 text-[#5A3728]"
                />
                <span>Active (visible on homepage)</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-black/15 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Review"
        description={`Are you sure you want to delete the review from "${deleteTarget?.client_name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
