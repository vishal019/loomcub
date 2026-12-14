"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/account";
  const { refreshAuth, refreshCart, refreshWishlist, toast } = useStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed");
        return;
      }
      await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
      toast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      if (data.user.role === "ADMIN" && redirect === "/account") {
        router.push("/admin");
      } else {
        router.push(redirect);
      }
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-7 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            LOOMCUB Atelier
          </p>
          <h1 className="font-serif text-4xl font-medium">Welcome Back</h1>
          <p className="text-sm text-[#686159]">Sign in to track orders, save favourites, and checkout faster.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159]">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs text-[#686159] hover:text-[#1C1A18] underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
            />
          </div>

          {error && <p className="text-xs text-[#B8735B] bg-[#F5EBE7] p-3 rounded-xl">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#3A3530] flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In <ArrowRight className="w-3.5 h-3.5" /></>}
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="pt-4 border-t border-[#D3C7B6] space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-[#686159] font-semibold">Demo Accounts</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("ananya@example.com");
                setPassword("Customer@2026");
              }}
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-[11px] font-medium hover:border-[#1C1A18]"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@loomcub.com");
                setPassword("LoomcubAdmin@2026");
              }}
              className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-[11px] font-medium hover:border-[#1C1A18]"
            >
              Fill Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-[#686159]">
          New to LOOMCUB?{" "}
          <Link href="/register" className="font-semibold text-[#1C1A18] underline underline-offset-4">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
