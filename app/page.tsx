"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const PLACEHOLDERS = [
  "Ask GPT to build a website...",
  "Study with Kim...",
  "Analyze my PDF...",
  "Generate React code...",
  "Create my research paper...",
];

const NAV_LINKS = ["Features", "AI Team", "Workspace", "Pricing", "About"];

const TEAM = [
  {
    name: "GPT",
    role: "Senior AI Software Engineer",
    desc: "I build websites, mobile apps, APIs, databases, and solve complex programming problems.",
    skills: ["React", "Next.js", "Python", "System Design"],
    cta: "Work with GPT",
    gradient: "from-primary to-secondary",
  },
  {
    name: "Kim",
    role: "Personal Learning Mentor",
    desc: "I make learning easier by explaining concepts, creating quizzes, and preparing you for exams.",
    skills: ["Study Plans", "Flashcards", "Quiz Generator", "PDF Summary"],
    cta: "Study with Kim",
    gradient: "from-secondary to-white",
  },
  {
    name: "Atlas",
    role: "Research Scientist",
    desc: "I specialize in research papers, citations, literature reviews, and technical documentation.",
    skills: ["Citations", "Literature Review", "Documentation"],
    cta: "Research with Atlas",
    gradient: "from-accent-purple to-secondary",
  },
  {
    name: "Nova",
    role: "Creative Director",
    desc: "I transform ideas into beautiful products, brands, and user experiences.",
    skills: ["UI Design", "Branding", "Prototyping"],
    cta: "Create with Nova",
    gradient: "from-accent-purple to-primary",
  },
  {
    name: "Orion",
    role: "Business Strategy Consultant",
    desc: "I help startups and businesses build strategies that succeed.",
    skills: ["Strategy", "Financial Modeling", "Market Research"],
    cta: "Plan with Orion",
    gradient: "from-primary to-accent-purple",
  },
];

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      {children}
    </div>
  );
}

function RotatingSearchBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % PLACEHOLDERS.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-8 max-w-xl mx-auto bg-surface border border-border rounded-2xl px-5 py-4 text-left text-sm sm:text-base text-text-muted font-medium backdrop-blur-sm transition-opacity">
      {PLACEHOLDERS[index]}
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg text-text overflow-x-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-bg/60 border-b border-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 sm:px-8 py-4">
          <span className="font-display text-base font-bold tracking-tight">
            JLSS<span className="text-secondary">.AI</span>
          </span>
          <nav className="hidden md:flex gap-7 text-sm text-text-muted font-medium">
            {NAV_LINKS.map((link) => (
              <span key={link} className="hover:text-text transition-colors cursor-pointer">
                {link}
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/chat" className="text-sm font-medium text-text-muted hover:text-text transition-colors hidden sm:block">
              Login
            </Link>
            <Link
              href="/chat"
              className="text-sm font-semibold px-4 py-2 rounded-full bg-primary text-white hover:brightness-110 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative text-center px-6 pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(45% 40% at 50% 20%, rgba(59,130,246,0.18), transparent 70%), radial-gradient(35% 30% at 75% 60%, rgba(167,139,250,0.14), transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-2xl mx-auto">
          <h1 className="font-display text-4xl sm:text-6xl font-bold leading-tight tracking-tight">
            Build. Learn. Create.
            <br />
            <span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent">
              One Intelligent Workspace.
            </span>
          </h1>
          <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">
            The next generation AI platform built for students, developers, researchers, and creators.
          </p>

          <RotatingSearchBar />

          <div className="flex flex-wrap gap-3 justify-center mt-8">
            <Link
              href="/chat"
              className="font-semibold text-sm px-6 py-3 rounded-full bg-primary text-white hover:brightness-110 transition-all"
            >
              Get Started
            </Link>
            <Link
              href="/chat"
              className="font-semibold text-sm px-6 py-3 rounded-full border border-border hover:border-secondary transition-colors"
            >
              Watch Demo
            </Link>
          </div>
        </div>
      </section>

      {/* AI Team */}
      <section className="relative px-6 pb-28 max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-14">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Meet Your AI Team</h2>
            <p className="text-text-muted text-sm mt-3">
              Every AI has a unique personality, expertise, and working style.
            </p>
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TEAM.map((member, i) => (
            <Reveal key={member.name} delay={i * 80}>
              <div className="h-full bg-surface border border-border rounded-2xl p-6 hover:-translate-y-1 hover:border-secondary/50 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${member.gradient}`} />
                  <span className="text-xs font-semibold text-success flex items-center gap-1">
                    ● Online
                  </span>
                </div>
                <h3 className="font-display text-base font-bold">{member.name}</h3>
                <p className="text-xs text-text-muted font-medium mb-3">{member.role}</p>
                <p className="text-sm text-text-muted leading-relaxed mb-4">{member.desc}</p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-surface-raised border border-border text-text-muted"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/agent/${member.name.toLowerCase()}`}
                  className="block text-center text-sm font-semibold py-2.5 rounded-lg bg-primary text-white hover:brightness-110 transition-all"
                >
                  {member.cta}
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}