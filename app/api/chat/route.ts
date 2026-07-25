import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { streamClaude } from "@/lib/claude";
import { streamOpenAI } from "@/lib/openai";
import { streamGroq } from "@/lib/groq";
import { embedText, cosineSimilarity } from "@/lib/embeddings";
import { PERSONAS } from "@/lib/personas";

export const runtime = "nodejs";

const BASE_SYSTEM_PROMPT =
  "You are a helpful, direct personal assistant. Be concise unless asked for depth.";

export async function POST(req: NextRequest) {
  try {
    const { conversationId, message, model, persona } = await req.json();

    if (!conversationId || !message || !model) {
      return new Response("Missing conversationId, message, or model", {
        status: 400,
      });
    }

    // Save the user's message
    await prisma.message.create({
      data: { conversationId, role: "user", content: message },
    });

    // Pull prior turns for context (memory within this conversation)
    const history = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
    });

    const messages = history.map((m: { role: string; content: string }) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    // Persona system prompt, if this conversation is with one of the AI team
    const personaData = persona ? PERSONAS[persona] : null;
    let systemPrompt = personaData ? personaData.systemPrompt : BASE_SYSTEM_PROMPT;

    // Retrieval-augmented context: if the user has uploaded docs, pull the most
    // relevant chunks and inject them into the system prompt.
    try {
      const chunkCount = await prisma.chunk.count();
      if (chunkCount > 0) {
        const queryEmbedding = await embedText(message);
        const allChunks = await prisma.chunk.findMany({
          include: { document: true },
        });
        type Scored = { content: string; filename: string; score: number };
        const scored: Scored[] = allChunks
          .map((c: { content: string; embedding: string; document: { filename: string } }) => ({
            content: c.content,
            filename: c.document.filename,
            score: cosineSimilarity(queryEmbedding, JSON.parse(c.embedding)),
          }))
          .sort((a: Scored, b: Scored) => b.score - a.score)
          .slice(0, 5);

        if (scored.length > 0) {
          const context = scored
            .map((s: Scored) => `[from ${s.filename}]\n${s.content}`)
            .join("\n\n---\n\n");
          systemPrompt = `${systemPrompt}\n\nUse the following context from the user's uploaded documents if relevant to their question. If it's not relevant, ignore it and answer normally.\n\n${context}`;
        }
      }
    } catch (err) {
      console.error("RAG retrieval failed, continuing without context:", err);
    }

    const stream =
      model === "claude"
        ? await streamClaude(messages, systemPrompt)
        : model === "openai"
          ? await streamOpenAI(messages, systemPrompt)
          : await streamGroq(messages, systemPrompt);

    // Tee the stream: one copy goes to the client, one gets buffered and saved to DB
    const [clientStream, saveStream] = stream.tee();

    (async () => {
      const reader = saveStream.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
      }
      await prisma.message.create({
        data: { conversationId, role: "assistant", content: full, model },
      });
      // Auto-title new conversations from the first user message
      const conv = await prisma.conversation.findUnique({
        where: { id: conversationId },
      });
      if (conv && conv.title === "New chat") {
        await prisma.conversation.update({
          where: { id: conversationId },
          data: { title: message.slice(0, 50) },
        });
      }
    })();

    return new Response(clientStream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    console.error("Chat request failed", error);
    const message = error instanceof Error ? error.message : "Unable to send message right now.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}