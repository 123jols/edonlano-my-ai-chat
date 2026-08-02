import { prisma } from "@/lib/db";

export default async function AdminOverviewPage() {
  const [totalUsers, totalConversations, totalMessages, messagesByModel] = await Promise.all([
    prisma.$queryRaw<{ count: bigint }[]>`SELECT COUNT(*)::bigint as count FROM profiles`.catch(() => [{ count: BigInt(0) }]),
    prisma.conversation.count(),
    prisma.message.count(),
    prisma.message.groupBy({
      by: ["model"],
      where: { role: "assistant" },
      _count: { model: true },
    }),
  ]);

  const userCount = Array.isArray(totalUsers) ? Number(totalUsers[0]?.count || 0) : 0;

  const stats = [
    { label: "Registered users", value: userCount },
    { label: "Conversations", value: totalConversations },
    { label: "Messages sent", value: totalMessages },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Overview</h1>
      <p className="text-text-muted text-sm mb-6">Usage across the whole app</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="border border-border rounded-xl p-5">
            <p className="text-2xl font-display font-bold">{s.value.toLocaleString()}</p>
            <p className="text-xs text-text-muted mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <h2 className="font-display text-base font-bold mb-3">Messages by model</h2>
      <div className="border border-border rounded-xl overflow-hidden max-w-md">
        <table className="w-full text-sm">
          <tbody>
            {messagesByModel.map((row) => (
              <tr key={row.model || "unknown"} className="border-b border-border last:border-0">
                <td className="px-4 py-3 capitalize">{row.model || "unknown"}</td>
                <td className="px-4 py-3 text-right text-text-muted">{row._count.model}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-text-muted mt-6">
        Note: exact API cost isn&apos;t tracked yet — this shows message volume per model, which is
        the main driver of cost.
      </p>
    </div>
  );
}