"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

function passwordIssues(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 8) issues.push("At least 8 characters");
  if (!/[a-z]/.test(password)) issues.push("A lowercase letter");
  if (!/[A-Z]/.test(password)) issues.push("An uppercase letter");
  if (!/[0-9]/.test(password)) issues.push("A number");
  return issues;
}

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [touched, setTouched] = useState(false);

  const issues = passwordIssues(password);
  const passwordValid = issues.length === 0;

  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError(null);

    if (!passwordValid) {
      setError("Please meet all password requirements below.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName, full_name: `${firstName} ${lastName}`.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSuccess(true);
  }

  async function handleGoogleSignup() {
    setGoogleLoading(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  if (success) {
    return (
      <div className="min-h-screen bg-bg text-text flex items-center justify-center px-6 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold mb-3">Check your email</h1>
          <p className="text-text-muted text-sm max-w-sm">
            We sent a confirmation link to <span className="text-text">{email}</span>. Click it to
            activate your account, then come back and log in.
          </p>
          <Link href="/login" className="inline-block mt-6 text-secondary text-sm font-medium hover:underline">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="font-display text-lg font-bold tracking-tight">
            JLSS<span className="text-secondary">.AI</span>
          </span>
          <h1 className="font-display text-2xl font-bold mt-4">Create your account</h1>
          <p className="text-text-muted text-sm mt-1">Join JLSS.AI to get started</p>
        </div>

        <button
          onClick={handleGoogleSignup}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-2 border border-border rounded-lg py-2.5 text-sm font-semibold hover:border-secondary transition-colors mb-5 disabled:opacity-50"
        >
          {googleLoading ? (
            <Spinner />
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.33A9 9 0 0 0 9 18z" />
              <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.95A9 9 0 0 0 0 9c0 1.45.35 2.83.95 4.03l3-2.33z" />
              <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .95 4.97l3 2.33C4.66 5.17 6.65 3.58 9 3.58z" />
            </svg>
          )}
          Continue with Google
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-text-muted">or</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleEmailSignup} className="space-y-3">
          <div className="flex gap-3">
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="First name"
              className="w-1/2 bg-surface border border-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-secondary transition-colors"
            />
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Last name"
              className="w-1/2 bg-surface border border-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-secondary transition-colors"
            />
          </div>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-secondary transition-colors"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setTouched(true)}
            placeholder="Password"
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
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-text-muted mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-secondary font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}