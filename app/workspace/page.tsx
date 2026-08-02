import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

const PANES = [
  {
    title: "Conversations, always in reach",
    desc: "A collapsible sidebar keeps every chat one click away, with search to find an old thread instantly.",
  },
  {
    title: "Focused chat, front and center",
    desc: "A clean, distraction-free thread with streaming responses so the conversation stays the focus.",
  },
  {
    title: "Context on the side",
    desc: "Uploaded documents and quick actions live in a side panel, ready whenever you need them.",
  },
];

export default function WorkspacePage() {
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
            One workspace.
            <br />
            <span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent">
              Everything in view.
            </span>
          </h1>
          <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">
            Chats, documents, and your AI team, laid out so nothing gets in the way of doing the work.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-16 max-w-5xl mx-auto">
        <Reveal>
          <div className="rounded-3xl border border-border bg-surface p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.24)]">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_2fr_1fr] gap-3 h-64 sm:h-72">
              <div className="rounded-2xl border border-border bg-surface-raised" />
              <div className="rounded-2xl border border-border bg-surface-raised flex items-end p-3">
                <div className="w-full h-9 rounded-xl border border-border bg-bg/40" />
              </div>
              <div className="rounded-2xl border border-border bg-surface-raised" />
            </div>
          </div>
        </Reveal>
      </section>

      <section className="relative px-6 pb-28 max-w-5xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-5">
          {PANES.map((pane, i) => (
            <Reveal key={pane.title} delay={i * 80}>
              <div className="h-full bg-surface border border-border rounded-2xl p-6">
                <h3 className="font-display text-base font-bold mb-2">{pane.title}</h3>
                <p className="text-sm text-text-muted leading-relaxed">{pane.desc}</p>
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
              Open the Workspace
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
