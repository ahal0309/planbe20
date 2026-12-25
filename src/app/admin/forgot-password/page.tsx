"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Mail, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/admin/login`,
        }
      );

      if (resetError) {
        setError(resetError.message);
      } else {
        setSent(true);
      }
    } catch {
      setError("Unable to send reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F5F2] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-black/10 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.06)] p-8 sm:p-10">
        <div className="mb-8">
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#5A3728] block mb-2">
            Plan Bē Studio
          </span>
          <h1 className="font-serif text-3xl text-[#111111] font-medium mb-2">
            Reset Password
          </h1>
          <p className="text-sm text-[#6A6A6A]">
            Enter your admin email address and we will send you a password reset link.
          </p>
        </div>

        {sent ? (
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium mb-1">Reset link sent</p>
              <p className="text-emerald-700/90">
                Please check <strong>{email}</strong> for instructions to reset your password.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4A4A] mb-2">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@planbe.co.in"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-black/15 text-sm text-[#111111] placeholder:text-[#A0A0A0] focus:outline-none focus:ring-2 focus:ring-[#5A3728]/30 focus:border-[#5A3728]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-[#5A3728] hover:bg-[#472B20] disabled:opacity-60 text-white text-sm font-semibold tracking-wide transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-black/5 text-center">
          <Link href="/admin/login" className="text-xs font-medium text-[#5A3728] hover:underline">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
