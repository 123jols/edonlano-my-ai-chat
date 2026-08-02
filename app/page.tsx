"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const PLACEHOLDERS = [
  "Ask GPT to build a website...",
  "Study with Kim...",
  "Analyze my PDF...",
  "Generate React code...",
  "Create my research paper...",
];

const TEAM = [
  { name: "GPT", role: "Senior AI Software Engineer", desc: "I build websites, mobile apps, APIs, databases, and solve complex programming problems.", skills: ["React", "Next.js", "Python", "System Design"], cta: "Work with GPT", gradient: "from-primary to-secondary" },
  { name: "Kim", role: "Personal Learning Mentor", desc: "I make learning easier by explaining concepts, creating quizzes, and preparing you for exams.", skills: ["Study Plans", "Flashcards", "Quiz Generator", "PDF Summary"], cta: "Study with Kim", gradient: "from-secondary to-white" },
  { name: "Atlas", role: "Research Scientist", desc: "I specialize in research papers, citations, literature reviews, and technical documentation.", skills: ["Citations", "Literature Review", "Documentation"], cta: "Research with Atlas", gradient: "from-accent-purple to-secondary" },
  { name: "Nova", role: "Creative Director", desc: "I transform ideas into beautiful products, brands, and user experiences.", skills: ["UI Design", "Branding", "Prototyping"], cta: "Create with Nova", gradient: "from-accent-purple to-primary" },
  { name: "Orion", role: "Business Strategy Consultant", desc: "I help startups and businesses build strategies that succeed.", skills: ["Strategy", "Financial Modeling", "Market Research"], cta: "Plan with Orion", gradient: "from-primary to-accent-purple" },
];

function RotatingSearchBar() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => { setIndex((i) => (i + 1) % PLACEHOLDERS.length); }, 2200);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="mt-8 max-w-xl mx-auto bg-surface border border-border rounded-2xl px-5 py-4 text-left text-sm sm:text-base text-text-muted font-medium backdrop-blur-sm transition-opacity">
      {PLACEHOLDERS[index]}
    </div>
  );
}

export default function Landing() {
  const supabase = createClient();
  const [checking, setChecking] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
      setChecking(false);
    });
  }, []);

  const loggedIn = !checking && !!userEmail;
  const firstName = userEmail ? userEmail.split("@")[0] : "";

  return (
    <div className="min-h-screen bg-bg text-text overflow-x-hidden">
      <SiteHeader />

      <section className="relative text-center px-6 pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(45% 40% at 50% 20%, rgba(59,130,246,0.18), transparent 70%), radial-gradient(35% 30% at 75% 60%, rgba(167,139,250,0.14), transparent 70%)" }} aria-hidden="true" />
        <div className="relative max-w-2xl mx-auto">
          {loggedIn ? (
            <>
              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-tight tracking-tight">Welcome back,<br /><span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent capitalize">{firstName}.</span></h1>
              <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">Pick up where you left off, or start something new with your AI team.</p>
              <div className="flex flex-wrap gap-3 justify-center mt-8">
                <Link href="/chat" className="font-semibold text-sm px-6 py-3 rounded-full bg-primary text-white hover:brightness-110 transition-all">Continue to Workspace</Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-tight tracking-tight">Build. Learn. Create.<br /><span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent">One Intelligent Workspace.</span></h1>
              <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">The next generation AI platform built for students, developers, researchers, and creators.</p>
              <RotatingSearchBar />
              <div className="flex flex-wrap gap-3 justify-center mt-8">
                <Link href="/signup" className="font-semibold text-sm px-6 py-3 rounded-full bg-primary text-white hover:brightness-110 transition-all">Get Started</Link>
                <a href="#team" className="font-semibold text-sm px-6 py-3 rounded-full border border-border hover:border-secondary transition-colors">Meet the Team</a>
              </div>
            </>
          )}
        </div>
      </section>

      <section id="team" className="relative px-6 pb-28 max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-14">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Meet Your AI Team</h2>
            <p className="text-text-muted text-sm mt-3">Every AI has a unique personality, expertise, and working style.</p>
          </div>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TEAM.map((member, i) => (
            <Reveal key={member.name} delay={i * 80}>
              <div className="h-full bg-surface border border-border rounded-2xl p-6 hover:-translate-y-1 hover:border-secondary/50 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${member.gradient}`} />
                  <span className="text-xs font-semibold text-success flex items-center gap-1">● Online</span>
                </div>
                <h3 className="font-display text-base font-bold">{member.name}</h3>
                <p className="text-xs text-text-muted font-medium mb-3">{member.role}</p>
                <p className="text-sm text-text-muted leading-relaxed mb-4">{member.desc}</p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {member.skills.map((skill) => (
                    <span key={skill} className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-surface-raised border border-border text-text-muted">{skill}</span>
                  ))}
                </div>
                <Link href={loggedIn ? `/agent/${member.name.toLowerCase()}` : "/login"} className="block text-center text-sm font-semibold py-2.5 rounded-lg bg-primary text-white hover:brightness-110 transition-all">{member.cta}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
