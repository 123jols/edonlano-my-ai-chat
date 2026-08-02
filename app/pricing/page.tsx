import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/Reveal";

export default function PricingPage() {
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
            Simple, honest
            <br />
            <span className="bg-gradient-to-r from-secondary via-secondary to-accent-purple bg-clip-text text-transparent">
              pricing.
            </span>
          </h1>
          <p className="text-text-muted text-base sm:text-lg mt-5 leading-relaxed">
            No hidden tiers. Start free, upgrade later if you need more.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-28 max-w-4xl mx-auto">
        <div className="grid sm:grid-cols-2 gap-5">
          <Reveal>
            <div className="h-full bg-surface border border-border rounded-2xl p-8 flex flex-col">
              <h3 className="font-display text-lg font-bold">Free</h3>
              <p className="text-3xl font-bold mt-3">$0</p>
              <p className="text-sm text-text-muted mt-1 mb-6">Everything you need to get started</p>
              <ul className="space-y-2.5 text-sm text-text-muted mb-8 flex-1">
                <li>✓ Full access to the AI team</li>
                <li>✓ Unlimited conversations</li>
                <li>✓ Document upload & Q&A</li>
                <li>✓ Voice input & output</li>
              </ul>
              <Link
                href="/signup"
                className="text-center text-sm font-semibold py-2.5 rounded-lg bg-primary text-white hover:brightness-110 transition-all"
              >
                Get Started
              </Link>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="h-full bg-surface border border-border rounded-2xl p-8 flex flex-col opacity-70">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-bold">Pro</h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-raised border border-border text-text-muted">
                  Coming soon
                </span>
              </div>
              <p className="text-3xl font-bold mt-3 text-text-muted">—</p>
              <p className="text-sm text-text-muted mt-1 mb-6">Higher limits and priority access</p>
              <ul className="space-y-2.5 text-sm text-text-muted mb-8 flex-1">
                <li>✓ Everything in Free</li>
                <li>✓ Priority response speed</li>
                <li>✓ Larger document uploads</li>
              </ul>
              <button
                disabled
                className="text-center text-sm font-semibold py-2.5 rounded-lg border border-border text-text-muted cursor-not-allowed"
              >
                Not yet available
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
