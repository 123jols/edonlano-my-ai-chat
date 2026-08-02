import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const FEATURES = [
  {
    title: "A whole AI team",
    desc: "Five specialized personas — an engineer, a mentor, a researcher, a designer, and a strategist — each with their own expertise and working style.",
    icon: "◆",
  },
  {
    title: "Real-time streaming chat",
    desc: "Responses stream in as they're generated, so you're never staring at a blank screen waiting for a wall of text.",
    icon: "◈",
  },
  {
    title: "Document upload & Q&A",
    desc: "Drop in a PDF, Word doc, or text file and ask questions about it directly in the conversation.",
    icon: "▤",
  },
  {
    title: "Voice input & output",
    desc: "Talk to your AI team out loud and have responses read back to you, hands-free.",
    icon: "◉",
  },
  {
    title: "Command palette",
    desc: "Hit ⌘K to jump between chats, start a new conversation, or fire off quick actions without touching the mouse.",
    icon: "⌘",
  },
  {
    title: "Organized conversations",
    desc: "Every chat is saved, searchable, and easy to pick back up — no more losing track of what you were working on.",
    icon: "▥",
  },
];

export default function FeaturesPage() {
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
            Everything you need,
            <br />
            <span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent">
              in one workspace.
            </span>
          </h1>
          <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">
            Built to get out of your way — so you can build, learn, and create faster.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-28 max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feature, i) => (
            <Reveal key={feature.title} delay={i * 80}>
              <div className="h-full bg-surface border border-border rounded-2xl p-6 hover:-translate-y-1 hover:border-secondary/50 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-surface-raised border border-border flex items-center justify-center text-secondary text-lg mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-display text-base font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{feature.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="text-center mt-16">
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
