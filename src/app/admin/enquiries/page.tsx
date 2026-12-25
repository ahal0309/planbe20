"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Search, Trash2, Mail, Phone, X } from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import Toast, { type ToastMessage } from "@/components/admin/Toast";
import type { ContactEnquiryRow } from "@/lib/cms/types";

export default function EnquiriesCmsPage() {
  const [enquiries, setEnquiries] = useState<ContactEnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<ContactEnquiryRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactEnquiryRow | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadEnquiries = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("contact_enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setEnquiries(data as ContactEnquiryRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const updateStatus = async (id: string, status: ContactEnquiryRow["status"]) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_enquiries")
      .update({ status })
      .eq("id", id);
    if (error) {
      setToast({ type: "error", text: error.message });
    } else {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      if (selected?.id === id) setSelected({ ...selected, status });
      setToast({ type: "success", text: `Marked as ${status.replace("_", " ")}.` });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_enquiries")
      .delete()
      .eq("id", deleteTarget.id);
    if (error) setToast({ type: "error", text: error.message });
    else {
      setToast({ type: "success", text: "Enquiry deleted." });
      if (selected?.id === deleteTarget.id) setSelected(null);
      loadEnquiries();
    }
    setDeleteTarget(null);
  };

  const filtered = enquiries.filter((e) => {
    const matchesSearch =
      e.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      (e.subject || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#111111] font-medium">Contact Enquiries</h1>
        <p className="text-sm text-[#6A6A6A] mt-1">
          View, filter, and respond to customer enquiries submitted via the website.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or subject..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-black/15 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-lg bg-white border border-black/15 text-sm w-fit"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF9F7] border-b border-black/5">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6A6A]">
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Subject</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#8A8A8A]">
                    Loading enquiries...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#8A8A8A]">
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((enq) => (
                  <tr
                    key={enq.id}
                    onClick={() => setSelected(enq)}
                    className="hover:bg-[#FAF9F7]/70 cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#111111]">{enq.customer_name}</p>
                      <p className="text-xs text-[#7A7A7A]">{enq.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#5A5A5A]">{enq.subject || "General Enquiry"}</td>
                    <td className="px-5 py-3.5 text-xs text-[#7A7A7A]">
                      {new Date(enq.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          updateStatus(enq.id, e.target.value as ContactEnquiryRow["status"])
                        }
                        className="px-2.5 py-1 rounded-md border border-black/15 text-xs font-medium bg-white"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(enq)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiry Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-lg p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl text-[#111111]">{selected.customer_name}</h2>
                <p className="text-xs text-[#7A7A7A] mt-0.5">
                  Submitted {new Date(selected.created_at).toLocaleString()}
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${selected.email}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F3EF] text-sm text-[#111111] hover:bg-[#EAE6DF]"
              >
                <Mail className="w-4 h-4 text-[#5A3728]" />
                {selected.email}
              </a>
              {selected.phone && (
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F3EF] text-sm text-[#111111] hover:bg-[#EAE6DF]"
                >
                  <Phone className="w-4 h-4 text-[#5A3728]" />
                  {selected.phone}
                </a>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6A6A6A] mb-1">
                Subject
              </p>
              <p className="text-sm font-medium text-[#111111]">
                {selected.subject || "General Enquiry"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6A6A6A] mb-1">
                Message
              </p>
              <p className="text-sm text-[#3A3A3A] whitespace-pre-wrap leading-relaxed bg-[#FAF9F7] p-4 rounded-lg border border-black/5">
                {selected.message}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-black/5">
              <select
                value={selected.status}
                onChange={(e) =>
                  updateStatus(selected.id, e.target.value as ContactEnquiryRow["status"])
                }
                className="px-3 py-2 rounded-lg border border-black/15 text-sm font-medium"
              >
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg bg-[#5A3728] text-white text-sm font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Enquiry"
        description={`Are you sure you want to delete the enquiry from "${deleteTarget?.customer_name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
