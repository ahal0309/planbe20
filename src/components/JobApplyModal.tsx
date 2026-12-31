"use client";

import React, { useState, useRef } from "react";
import { X, Upload, Loader2, CheckCircle2, FileText } from "lucide-react";

export interface ApplyJob {
  id?: string;
  title: string;
  category: string;
  location: string;
  type: string;
}

interface JobApplyModalProps {
  job: ApplyJob | null;
  whatsappNumber?: string;
  onClose: () => void;
}

export default function JobApplyModal({
  job,
  whatsappNumber = "917907082793",
  onClose,
}: JobApplyModalProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  if (!job) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus("idle");
    setErrorMsg("");

    try {
      const formData = new FormData();
      if (job.id) formData.append("job_id", job.id);
      formData.append("job_title", job.title);
      formData.append("full_name", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("portfolio_url", portfolioUrl);
      formData.append("cover_letter", coverLetter);
      if (cvFile) formData.append("cv", cvFile);

      const res = await fetch("/api/job-applications", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to submit application.");

      // Also open WhatsApp with the pre-filled job application details
      const waTarget = (whatsappNumber || "917907082793").replace(/[^0-9]/g, "");
      const waText = [
        `Hello Plan Bē Studio,`,
        `New Job Application: ${job.title}`,
        `Name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        portfolioUrl ? `Portfolio: ${portfolioUrl}` : null,
        json.cv_url ? `CV: ${json.cv_url}` : null,
        coverLetter ? `Message: ${coverLetter}` : null,
      ]
        .filter(Boolean)
        .join("\n");
      window.open(
        `https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`,
        "_blank",
        "noopener,noreferrer"
      );

      setStatus("success");
      setFullName("");
      setEmail("");
      setPhone("");
      setPortfolioUrl("");
      setCoverLetter("");
      setCvFile(null);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-black/10 shadow-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8FA3A6] block mb-1">
              {job.category} · {job.location}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#111111]">
              Apply for {job.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#8A8A8A] hover:text-[#111111] p-1"
            aria-label="Close application modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {status === "success" ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-2xl text-[#111111]">Application Submitted</h3>
            <p className="text-sm text-[#6A6A6A] max-w-sm mx-auto">
              Thank you for applying for <strong>{job.title}</strong>. Our studio team has received your details and CV and will get in touch soon.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-6 py-2.5 rounded-sm bg-[#5A3728] text-white text-xs font-bold tracking-[0.18em] uppercase"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {status === "error" && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:border-[#5A3728]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:border-[#5A3728]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 00000 00000"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:border-[#5A3728]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
                  Portfolio / LinkedIn URL
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:border-[#5A3728]"
                />
              </div>
            </div>

            {/* CV Upload */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
                Upload CV / Resume (PDF, DOC, DOCX) *
              </label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full px-4 py-4 rounded-lg border border-dashed border-[#5A3728]/40 bg-[#FAF9F7] hover:bg-[#F3EFE8] transition flex items-center justify-center gap-2.5 text-sm text-[#4A4A4A]"
              >
                {cvFile ? (
                  <>
                    <FileText className="w-4 h-4 text-[#5A3728]" />
                    <span className="font-medium text-[#111111] truncate max-w-[280px]">
                      {cvFile.name}
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 text-[#5A3728]" />
                    <span>Click to choose your CV / Resume</span>
                  </>
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                required
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6A6A6A] mb-1.5">
                Cover Letter / Message
              </label>
              <textarea
                rows={3}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell us briefly about your experience and why you'd like to join Plan Bē..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-black/15 text-sm focus:outline-none focus:border-[#5A3728] resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-black/5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-sm border border-black/15 text-xs font-bold tracking-wider uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-sm bg-[#5A3728] hover:bg-[#3E2723] disabled:opacity-60 text-white text-xs font-bold tracking-[0.18em] uppercase flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
