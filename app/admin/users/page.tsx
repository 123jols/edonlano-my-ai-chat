import { requireAdmin, createServerSupabase } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabaseAdmin";
import RoleToggle from "./RoleToggle";

function formatLastSeen(iso: string | undefined) {
  if (!iso) return "Never";
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default async function AdminUsersPage() {
  await requireAdmin();

  const supabase = await createServerSupabase();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, email, role, created_at")
    .order("created_at", { ascending: false });

  let lastSeenById = new Map<string, string | undefined>();
  let loginActivityAvailable = true;
  try {
    const admin = createAdminSupabase();
    const { data: authData } = await admin.auth.admin.listUsers({ perPage: 1000 });
    lastSeenById = new Map(authData?.users.map((u) => [u.id, u.last_sign_in_at]) ?? []);
  } catch {
    loginActivityAvailable = false;
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Users</h1>
      <p className="text-text-muted text-sm mb-6">{profiles?.length || 0} registered</p>

      {!loginActivityAvailable && (
        <div className="mb-6 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-muted">
          Login activity is unavailable — add <code className="text-text">SUPABASE_SERVICE_ROLE_KEY</code> to your
          environment to see last login times.
        </div>
      )}

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface border-b border-border text-left text-text-muted">
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Last login</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {profiles?.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">{p.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      p.role === "admin" ? "bg-primary/15 text-primary" : "bg-surface-raised text-text-muted"
                    }`}
                  >
                    {p.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {new Date(p.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-text-muted">
                  {loginActivityAvailable ? formatLastSeen(lastSeenById.get(p.id)) : "—"}
                </td>
                <td className="px-4 py-3">
                  <RoleToggle userId={p.id} currentRole={p.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}