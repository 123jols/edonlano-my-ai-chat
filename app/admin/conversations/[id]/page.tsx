import { prisma } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function AdminConversationDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!conversation) notFound();

  return (
    <div>
      <Link href="/admin/conversations" className="text-xs text-text-muted hover:text-text">
        ← Back to conversations
      </Link>

      <h1 className="font-display text-2xl font-bold mt-3 mb-1">{conversation.title}</h1>
      <p className="text-text-muted text-sm mb-6">
        {conversation.messages.length} messages · created{" "}
        {new Date(conversation.createdAt).toLocaleString()}
      </p>

      <div className="space-y-4 max-w-2xl">
        {conversation.messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-lg px-4 py-3 text-sm whitespace-pre-wrap ${
              m.role === "user" ? "bg-surface-raised" : "bg-surface border border-border"
            }`}
          >
            <p className="text-xs text-text-muted font-medium mb-1.5">
              {m.role === "user" ? "User" : `Assistant${m.model ? ` (${m.model})` : ""}`}
            </p>
            {m.content}
          </div>
        ))}
      </div>
    </div>
  );
}