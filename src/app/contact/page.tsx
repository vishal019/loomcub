"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sentMsg, setSentMsg] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSentMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError(d.error || "Unable to send message");
      } else {
        setSentMsg(d.message);
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8735B]">
            Atelier Concierge
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">We&apos;d love to hear from you.</h1>
          <p className="text-sm text-[#686159] leading-relaxed">
            Whether you need sizing guidance, custom birthday gifting trunks, or order assistance, our studio team responds within 24 hours.
          </p>
          <div className="space-y-3 text-sm pt-2">
            <p className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#B8735B]" /> 14 Atelier Lane, Bandra West, Mumbai 400050</p>
            <p className="flex items-center gap-3"><Mail className="w-4 h-4 text-[#B8735B]" /> care@loomcub.com</p>
            <p className="flex items-center gap-3"><Phone className="w-4 h-4 text-[#B8735B]" /> +91 22 4890 2100</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 p-7 sm:p-10 rounded-3xl bg-[#F3EDE3] border border-[#E6DDD0] space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
            />
          </div>
          <input
            required
            placeholder="Subject (e.g. Sizing question, Order inquiry)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
          />
          <textarea
            required
            rows={5}
            placeholder="How can we help?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D3C7B6] text-sm"
          />
          {error && <p className="text-xs text-[#B8735B]">{error}</p>}
          {sentMsg && (
            <p className="text-sm text-[#4F624A] flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4" /> {sentMsg}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3.5 rounded-full bg-[#1C1A18] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em]"
          >
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
