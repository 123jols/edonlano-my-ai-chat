import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function AdminConversationsPage() {
  const conversations = await prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      _count: { select: { messages: true } },
    },
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold mb-1">Conversations</h1>
      <p className="text-text-muted text-sm mb-6">
        Showing the {conversations.length} most recently active
      </p>

      <div className="border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface border-b border-border text-left text-text-muted">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Messages</th>
              <th className="px-4 py-3 font-medium">Last active</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {conversations.map((c) => (
              <tr key={c.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">{c.title}</td>
                <td className="px-4 py-3 text-text-muted">{c._count.messages}</td>
                <td className="px-4 py-3 text-text-muted">
                  {new Date(c.updatedAt).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/conversations/${c.id}`}
                    className="text-xs font-medium text-secondary hover:underline"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}