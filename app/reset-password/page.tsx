"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

function Spinner() {
  return (
    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function passwordIssues(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 8) issues.push("At least 8 characters");
  if (!/[a-z]/.test(password)) issues.push("A lowercase letter");
  if (!/[A-Z]/.test(password)) issues.push("An uppercase letter");
  if (!/[0-9]/.test(password)) issues.push("A number");
  return issues;
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [touched, setTouched] = useState(false);

  const issues = passwordIssues(password);
  const passwordValid = issues.length === 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);

    if (!passwordValid) {
      setError("Please meet all password requirements below.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/login"), 2000);
  }

  if (done) {
    return (
      <div className="min-h-screen bg-bg text-text flex items-center justify-center px-6 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold mb-3">Password updated</h1>
          <p className="text-text-muted text-sm">Taking you to login...</p>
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
          <h1 className="font-display text-2xl font-bold mt-4">Set a new password</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setTouched(true)}
            placeholder="New password"
            className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-secondary transition-colors"
          />

          {touched && password.length > 0 && (
            <ul className="text-xs space-y-1 pl-1">
              {["At least 8 characters", "A lowercase letter", "An uppercase letter", "A number"].map((rule) => {
                const met = !issues.includes(rule);
                return (
                  <li key={rule} className={met ? "text-success" : "text-text-muted"}>
                    {met ? "✓" : "○"} {rule}
                  </li>
                );
              })}
            </ul>
          )}

          {error && <p className="text-danger text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-semibold text-sm py-2.5 rounded-lg hover:brightness-110 transition-all disabled:opacity-50"
          >
            {loading && <Spinner />}
            {loading ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}