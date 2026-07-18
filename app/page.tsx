"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const FEATURES = [
  {
    title: "AI Chat",
    desc: "Ask anything, get instant, streaming answers from Claude or ChatGPT.",
    color: "electric",
  },
  {
    title: "Study Assistant",
    desc: "Summarize notes, generate quizzes, and build flashcards in seconds.",
    color: "cyan",
  },
  {
    title: "PDF AI",
    desc: "Upload readings and ask questions — answers pulled straight from the source.",
    color: "purple",
  },
  {
    title: "Smart Notes",
    desc: "A rich editor with AI rewrite, grammar check, and auto-save built in.",
    color: "electric",
  },
];

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const COUNT = prefersReduced ? 0 : Math.min(80, Math.floor((width * height) / 18000));
    const points = Array.from({ length: COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));

    let raf: number;
    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      for (const p of points) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.strokeStyle = `rgba(61, 139, 255, ${0.12 * (1 - dist / 120)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }
      for (const p of points) {
        ctx.fillStyle = "rgba(150, 190, 255, 0.6)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    draw();

    function onResize() {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    }
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
}

function AiOrb() {
  return (
    <div className="relative w-56 h-56 mx-auto" aria-hidden="true">
      <div className="absolute inset-0 rounded-full animate-orb-float">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-electric via-cyan to-purple opacity-80 blur-md" />
        <div className="absolute inset-4 rounded-full bg-bg" />
        <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-electric/40 via-transparent to-purple/40" />
      </div>
      <div className="absolute inset-[-14px] rounded-full border border-electric/30 animate-orb-spin-slow" />
      <div className="absolute inset-[-28px] rounded-full border border-cyan/20 animate-orb-spin-reverse" />
    </div>
  );
}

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

const colorMap: Record<string, string> = {
  electric: "border-electric/30 text-electric",
  cyan: "border-cyan/30 text-cyan",
  purple: "border-purple/30 text-purple",
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-bg text-text overflow-x-hidden">
      {/* Nav */}
      <header className="relative z-20 flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <span className="font-display text-lg font-medium tracking-wide">
          JLSS <span className="text-electric">AI</span>
        </span>
        <Link
          href="/chat"
          className="text-sm font-medium px-4 py-2 rounded-full border border-border hover:border-electric transition-colors"
        >
          Sign in
        </Link>
      </header>

      {/* Hero */}
      <section className="relative min-h-[88vh] flex flex-col items-center justify-center text-center px-6">
        <ParticleField />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 30%, rgba(61,139,255,0.14), transparent 70%), radial-gradient(40% 40% at 80% 70%, rgba(167,139,250,0.10), transparent 70%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-3xl">
          <AiOrb />
          <h1 className="font-display text-4xl sm:text-6xl font-medium mt-8 leading-tight">
            Your intelligent
            <br />
            <span className="bg-gradient-to-r from-electric via-cyan to-purple bg-clip-text text-transparent">
              learning operating system
            </span>
          </h1>
          <p className="text-text-muted text-base sm:text-lg mt-6 max-w-xl mx-auto">
            JLSS AI brings chat, study tools, notes, and your documents together —
            built for how students actually work.
          </p>
          <div className="flex flex-wrap gap-4 justify-center mt-10">
            <Link
              href="/chat"
              className="font-display text-sm font-medium px-6 py-3 rounded-full bg-electric text-bg hover:brightness-110 transition-all"
            >
              Start learning
            </Link>
            <Link
              href="/chat"
              className="font-display text-sm font-medium px-6 py-3 rounded-full border border-border hover:border-cyan transition-colors"
            >
              Try JLSS AI
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="relative z-10 px-6 pb-32 max-w-6xl mx-auto">
        <Reveal>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-center mb-14">
            Everything you need, in one place
          </h2>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 100}>
              <div
                className={`h-full rounded-2xl p-6 border backdrop-blur-sm bg-surface hover:-translate-y-1 transition-transform duration-300 ${colorMap[f.color]}`}
              >
                <div className={`w-9 h-9 rounded-full border mb-4 ${colorMap[f.color]}`} />
                <h3 className="font-display text-base font-medium text-text mb-2">{f.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <style>{`
        @keyframes orb-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes orb-spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes orb-spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-orb-float { animation: orb-float 4s ease-in-out infinite; }
        .animate-orb-spin-slow { animation: orb-spin-slow 12s linear infinite; }
        .animate-orb-spin-reverse { animation: orb-spin-reverse 18s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .animate-orb-float, .animate-orb-spin-slow, .animate-orb-spin-reverse { animation: none; }
        }
      `}</style>
    </div>
  );
}
