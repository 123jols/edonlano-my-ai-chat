import { PERSONAS } from "@/lib/personas";

export default function AdminPersonasPage() {
  const personas = Object.values(PERSONAS);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Personas</h1>
      <p className="text-text-muted text-sm mb-6">
        {personas.length} active · defined in lib/personas.ts
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        {personas.map((p) => (
          <div key={p.slug} className="border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold">{p.name}</h3>
              <span className="text-xs text-text-muted">/agent/{p.slug}</span>
            </div>
            <p className="text-xs text-text-muted font-medium mb-3">{p.role}</p>
            <p className="text-sm text-text-muted leading-relaxed">{p.tagline}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-text-muted mt-6">
        To edit a persona&apos;s personality or add a new one, update{" "}
        <code className="bg-surface px-1.5 py-0.5 rounded">lib/personas.ts</code> directly.
      </p>
    </div>
  );
}