import Link from "next/link";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/conversations", label: "Conversations" },
  { href: "/admin/personas", label: "Personas" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-text flex">
      <aside className="w-56 shrink-0 border-r border-border p-5">
        <Link href="/" className="font-display text-sm font-bold tracking-tight block mb-8">
          JLSS<span className="text-secondary">.AI</span>
          <span className="block text-xs text-text-muted font-normal mt-0.5">Admin</span>
        </Link>
        <nav className="space-y-1">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block text-sm text-text-muted hover:text-text hover:bg-surface px-3 py-2 rounded-lg transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="block text-xs text-text-muted hover:text-text mt-8 px-3">
          ← Back to app
        </Link>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}