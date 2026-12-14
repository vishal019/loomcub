"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshAuth, refreshCart, refreshWishlist, toast } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to register");
        return;
      }
      await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
      toast("Welcome to LOOMCUB!");
      router.push("/account");
    } catch {
      setError("Network error while creating account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] p-7 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            Join the Family
          </p>
          <h1 className="font-serif text-4xl font-medium">Create Account</h1>
          <p className="text-sm text-[#686159]">Save addresses, manage returns, and collect little favourites.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
              Email Address *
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
              Mobile Number (Optional)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98112 77890"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm focus:outline-none focus:border-[#1C1A18]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#686159] mb-1.5">
              Password (min. 6 characters) *
            </label>
            <input
              type="password"
              required
              minLength={6}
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
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create Account <ArrowRight className="w-3.5 h-3.5" /></>}
          </button>
        </form>

        <p className="text-center text-sm text-[#686159]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#1C1A18] underline underline-offset-4">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
