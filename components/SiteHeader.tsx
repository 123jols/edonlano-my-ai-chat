"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";

const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "AI Team", href: "/#team" },
  { label: "Workspace", href: "/workspace" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export function SiteHeader() {
  const supabase = createClient();
  const [checking, setChecking] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setLoggedIn(!!data.user);
      setChecking(false);
    });
  }, []);

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-bg/60 border-b border-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 sm:px-8 py-4">
        <Link href="/" className="font-display text-base font-bold tracking-tight">
          JLSS<span className="text-secondary">.AI</span>
        </Link>
        <nav className="hidden md:flex gap-7 text-sm text-text-muted font-medium">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className="hover:text-text transition-colors cursor-pointer">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          {!checking && loggedIn ? (
            <Link
              href="/chat"
              className="text-sm font-semibold px-4 py-2 rounded-full bg-primary text-white hover:brightness-110 transition-all"
            >
              Go to Workspace
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-text-muted hover:text-text transition-colors hidden sm:block">
                Login
              </Link>
              <Link
                href="/signup"
                className="text-sm font-semibold px-4 py-2 rounded-full bg-primary text-white hover:brightness-110 transition-all"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
