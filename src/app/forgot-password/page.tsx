"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset instructions");
      } else {
        setMessage(data.message);
        if (data.demoResetToken) {
          setToken(data.demoResetToken);
        }
        setStep("reset");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password");
      } else {
        setMessage(data.message);
        setStep("done");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-7 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            Account Recovery
          </p>
          <h1 className="font-serif text-4xl font-medium">Reset Password</h1>
        </div>

        {step === "request" && (
          <form onSubmit={handleRequest} className="space-y-4">
            <p className="text-sm text-[#686159] text-center">
              Enter your registered email address and we&apos;ll issue a secure reset token.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
            {error && <p className="text-xs text-[#B8735B]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em]"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        {step === "reset" && (
          <form onSubmit={handleReset} className="space-y-4">
            {message && <p className="text-xs text-[#4F624A] bg-[#EEF1EC] p-3 rounded-xl">{message}</p>}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                Reset Token
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
              />
            </div>
            {error && <p className="text-xs text-[#B8735B]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em]"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-[#4F624A] mx-auto" />
            <p className="text-sm font-medium">{message}</p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider"
            >
              Sign In Now <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
