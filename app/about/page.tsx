import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-bg text-text overflow-x-hidden">
      <SiteHeader />

      <section className="relative text-center px-6 pt-20 pb-16 sm:pt-28 sm:pb-20 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(45% 40% at 50% 20%, rgba(59,130,246,0.18), transparent 70%), radial-gradient(35% 30% at 75% 60%, rgba(167,139,250,0.14), transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-2xl mx-auto">
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
            Built for people who
            <br />
            <span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent">
              want to keep moving.
            </span>
          </h1>
          <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">
            JLSS.AI started as a simple idea: one focused workspace, with a small team of AI
            specialists, instead of a dozen disconnected tools and tabs.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-28 max-w-3xl mx-auto">
        <Reveal>
          <div className="bg-surface border border-border rounded-2xl p-8 space-y-5 text-sm text-text-muted leading-relaxed">
            <p>
              Whether you&apos;re shipping code, studying for an exam, writing a paper, or planning a
              business, the AI you need is different every time. So instead of one generic chatbot,
              JLSS.AI gives you a small team — each persona built around a specific kind of work.
            </p>
            <p>
              It&apos;s an independent project, built and maintained by a solo developer, with a simple
              goal: make the workspace feel calm, fast, and out of your way — so the AI is the tool,
              not the distraction.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="text-center mt-12">
            <Link
              href="/signup"
              className="inline-block font-semibold text-sm px-6 py-3 rounded-full bg-primary text-white hover:brightness-110 transition-all"
            >
              Get Started
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
