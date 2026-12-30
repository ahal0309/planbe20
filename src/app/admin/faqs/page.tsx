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
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import { defaultFaqs } from "@/components/FaqSection";
import type { FaqRow } from "@/lib/cms/types";

const emptyFaq: Partial<FaqRow> = {
  question: "",
  answer: "",
  display_order: 0,
  is_active: true,
};

export default function FaqsCmsPage() {
  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<FaqRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FaqRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadFaqs = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("faqs")
      .select("*")
      .order("display_order", { ascending: true });
    if (data) setFaqs(data as FaqRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const handleSeedDefaultFaqs = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const rows = defaultFaqs.map((f, idx) => ({
        question: f.q,
        answer: f.a,
        display_order: idx,
        is_active: true,
      }));
      const { error } = await supabase.from("faqs").insert(rows);
      if (error) throw error;
      setToast({ type: "success", text: `Imported all ${rows.length} existing FAQs.` });
      loadFaqs();
    } catch (err) {
      setToast({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to import FAQs. Run 005_faqs.sql first.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing?.question || !editing?.answer) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        question: editing.question.trim(),
        answer: editing.answer.trim(),
        display_order: editing.display_order ?? faqs.length,
        is_active: editing.is_active ?? true,
      };
      const { error } = editing.id
        ? await supabase.from("faqs").update(payload).eq("id", editing.id)
        : await supabase.from("faqs").insert(payload);

      if (error) throw error;
      setToast({ type: "success", text: editing.id ? "FAQ updated." : "FAQ added." });
      setEditing(null);
      loadFaqs();
    } catch (err) {
      setToast({ type: "error", text: err instanceof Error ? err.message : "Failed to save FAQ." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase.from("faqs").delete().eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "FAQ deleted." });
      loadFaqs();
    }
    setDeleteTarget(null);
  };

  const moveFaq = async (idx: number, dir: -1 | 1) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= faqs.length) return;
    const a = faqs[idx];
    const b = faqs[swapIdx];
    const supabase = createClient();
    await Promise.all([
      supabase.from("faqs").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("faqs").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    loadFaqs();
  };

  const toggleActive = async (faq: FaqRow) => {
    const supabase = createClient();
    await supabase.from("faqs").update({ is_active: !faq.is_active }).eq("id", faq.id);
    loadFaqs();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#111111] font-medium">FAQs</h1>
          <p className="text-sm text-[#6A6A6A] mt-1">
            Add, edit, reorder, and show/hide Frequently Asked Questions on the Contact page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...emptyFaq, display_order: faqs.length })}
          className="px-4 py-2.5 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-sm font-semibold flex items-center gap-2 transition w-fit"
        >
          <Plus className="w-4 h-4" />
          Add FAQ
        </button>
      </div>

      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F7] border-b border-black/5">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                <th className="px-5 py-3.5">Question</th>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-[#8A8A8A]">
                    Loading FAQs...
                  </td>
                </tr>
              ) : faqs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-[#8A8A8A] space-y-3">
                    <p>No FAQs in Supabase yet.</p>
                    <button
                      type="button"
                      onClick={handleSeedDefaultFaqs}
                      disabled={saving}
                      className="px-4 py-2 rounded-lg bg-[#5A3728] hover:bg-[#472B20] text-white text-xs font-semibold transition disabled:opacity-60"
                    >
                      {saving ? "Importing..." : `Import Existing ${defaultFaqs.length} FAQs`}
                    </button>
                  </td>
                </tr>
              ) : (
                faqs.map((faq, idx) => (
                  <tr key={faq.id} className="hover:bg-[#FAF9F7]/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#111111]">{faq.question}</p>
                      <p className="text-xs text-[#7A7A7A] truncate max-w-xl mt-0.5">{faq.answer}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => moveFaq(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => moveFaq(idx, 1)} disabled={idx === faqs.length - 1} className="p-1 rounded hover:bg-black/5 disabled:opacity-30">
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(faq)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                          faq.is_active ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {faq.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button type="button" onClick={() => setEditing({ ...faq })} className="p-2 rounded-lg text-[#4A4A4A] hover:bg-black/5">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(faq)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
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
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl text-[#111111]">
                {editing.id ? "Edit FAQ" : "Add FAQ"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Question
                </label>
                <input
                  type="text"
                  required
                  value={editing.question || ""}
                  onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-black/15 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-1.5">
                  Answer
                </label>
                <textarea
                  rows={6}
                  required
                  value={editing.answer || ""}
                  onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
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
                <span>Active (visible on website)</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
                <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-black/15 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#5A3728] text-white text-sm font-semibold flex items-center gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete FAQ"
        description={`Are you sure you want to delete "${deleteTarget?.question}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
