"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-bg text-text flex items-center justify-center px-6 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold mb-3">Check your email</h1>
          <p className="text-text-muted text-sm max-w-sm">
            If an account exists for <span className="text-text">{email}</span>, we sent a link to
            reset your password.
          </p>
          <Link href="/login" className="inline-block mt-6 text-secondary text-sm font-medium hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="font-display text-lg font-bold tracking-tight">
            JLSS<span className="text-secondary">.AI</span>
          </span>
          <h1 className="font-display text-2xl font-bold mt-4">Reset your password</h1>
          <p className="text-text-muted text-sm mt-1">
            Enter your email and we&apos;ll send you a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-secondary transition-colors"
          />

          {error && <p className="text-danger text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-semibold text-sm py-2.5 rounded-lg hover:brightness-110 transition-all disabled:opacity-50"
          >
            {loading && <Spinner />}
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          <Link href="/login" className="text-secondary font-medium hover:underline">
            ← Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}