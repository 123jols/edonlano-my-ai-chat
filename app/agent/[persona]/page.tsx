"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PERSONAS } from "@/lib/personas";

type Msg = { role: "user" | "assistant"; content: string };
type Stage = "loading" | "intro" | "chat";

export default function AgentPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params.persona as string) || "";
  const persona = PERSONAS[slug];

  const [stage, setStage] = useState<Stage>("loading");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!persona) return;
    const timer = setTimeout(() => setStage("intro"), 1100);
    return () => clearTimeout(timer);
  }, [persona]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  if (!persona) {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center gap-4">
        <p className="text-text-muted">Couldn't find that AI teammate.</p>
        <Link href="/" className="text-sm font-semibold px-4 py-2 rounded-full bg-primary text-white">
          Back home
        </Link>
      </div>
    );
  }

  async function startChat() {
    setStage("chat");
    const res = await fetch("/api/conversations", { method: "POST" });
    const conv = await res.json();
    setConversationId(conv.id);
    setMessages([{ role: "assistant", content: persona.greeting }]);
  }

  async function send() {
    if (!input.trim() || streaming || !conversationId) return;
    const userMsg: Msg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId,
        message: userMsg.content,
        model: "groq",
        persona: persona.slug,
      }),
    });

    if (!res.body) {
      setStreaming(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let full = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      full += decoder.decode(value, { stream: true });
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: full };
        return copy;
      });
    }
    setStreaming(false);
  }

  // --- Loading ---
  if (stage === "loading") {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center gap-5">
        <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${persona.gradient} animate-pulse`} />
        <p className="text-text-muted text-sm">Loading {persona.name}...</p>
      </div>
    );
  }

  // --- Introduction ---
  if (stage === "intro") {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center px-6 text-center">
        <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${persona.gradient} mb-6`} />
        <h1 className="font-display text-3xl font-bold">{persona.name}</h1>
        <p className="text-text-muted text-sm font-medium mt-1">{persona.role}</p>
        <p className="max-w-md text-text-muted text-sm mt-5 leading-relaxed">{persona.tagline}</p>
        <div className="flex flex-wrap gap-2 justify-center mt-5">
          {persona.skills.map((s) => (
            <span
              key={s}
              className="text-xs font-medium px-3 py-1.5 rounded-full bg-surface border border-border text-text-muted"
            >
              {s}
            </span>
          ))}
        </div>
        <button
          onClick={startChat}
          className="mt-9 font-semibold text-sm px-7 py-3 rounded-full bg-primary text-white hover:brightness-110 transition-all"
        >
          Start chatting with {persona.name}
        </button>
        <Link href="/" className="text-xs text-text-muted mt-5 hover:text-text transition-colors">
          ← Back to team
        </Link>
      </div>
    );
  }

  // --- Chat workspace ---
  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border">
        <button onClick={() => router.push("/")} className="text-text-muted hover:text-text text-sm">
          ←
        </button>
        <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${persona.gradient}`} />
        <div>
          <p className="font-display text-sm font-bold leading-none">{persona.name}</p>
          <p className="text-xs text-text-muted leading-none mt-1">{persona.role}</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-4 max-w-3xl w-full mx-auto">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[75%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === "user" ? "bg-surface-raised" : "bg-surface border border-border"
              }`}
            >
              {m.content || (streaming && i === messages.length - 1 ? "…" : "")}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-4">
        <div className="max-w-3xl mx-auto flex items-end gap-2 bg-surface border border-border rounded-lg px-3 py-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={`Message ${persona.name}...`}
            rows={1}
            className="flex-1 bg-transparent resize-none outline-none text-sm py-1.5 max-h-40"
          />
          <button
            onClick={send}
            disabled={streaming || !input.trim()}
            className="bg-primary text-white font-semibold text-sm px-4 py-1.5 rounded-md disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}