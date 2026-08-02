"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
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
  const [composerHeight, setComposerHeight] = useState(44);
  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const initial = persona?.name?.charAt(0).toUpperCase() ?? "?";

  useEffect(() => {
    if (!persona) return;
    const timer = setTimeout(() => setStage("intro"), 1100);
    return () => clearTimeout(timer);
  }, [persona]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  if (!persona) {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center gap-4">
        <p className="text-text-muted">Couldn&apos;t find that AI teammate.</p>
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

  function handleComposerChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setInput(event.target.value);
    setComposerHeight(Math.min(160, Math.max(44, event.target.scrollHeight)));
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  // --- Loading ---
  if (stage === "loading") {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center gap-5">
        <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${persona.gradient} animate-pulse flex items-center justify-center font-display text-xl font-bold text-white/90`}>
          {initial}
        </div>
        <p className="text-text-muted text-sm">Loading {persona.name}...</p>
      </div>
    );
  }

  // --- Introduction ---
  if (stage === "intro") {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center px-6 text-center">
        <div className={`w-24 h-24 rounded-full bg-gradient-to-br ${persona.gradient} mb-6 flex items-center justify-center font-display text-3xl font-bold text-white/90 shadow-[0_0_40px_rgba(59,130,246,0.25)]`}>
          {initial}
        </div>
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
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border bg-bg/80 backdrop-blur-xl sticky top-0 z-10">
        <button
          onClick={() => router.push("/")}
          className="w-8 h-8 flex items-center justify-center rounded-full text-text-muted hover:text-text hover:bg-surface transition-colors text-sm"
        >
          ←
        </button>
        <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${persona.gradient} flex items-center justify-center font-display text-sm font-bold text-white/90`}>
          {initial}
        </div>
        <div>
          <p className="font-display text-sm font-bold leading-none">{persona.name}</p>
          <p className="text-xs text-text-muted leading-none mt-1.5 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> {persona.role}
          </p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-5 max-w-3xl w-full mx-auto">
        {messages.map((m, i) => {
          const isUser = m.role === "user";
          const isEmptyStreaming = streaming && i === messages.length - 1 && !m.content;
          return (
            <div key={i} className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
              {!isUser && (
                <div className={`w-7 h-7 shrink-0 rounded-full bg-gradient-to-br ${persona.gradient} flex items-center justify-center font-display text-xs font-bold text-white/90`}>
                  {initial}
                </div>
              )}
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                  isUser
                    ? "bg-primary text-white rounded-br-sm"
                    : "bg-surface border border-border rounded-bl-sm"
                }`}
              >
                {isEmptyStreaming ? (
                  <span className="flex items-center gap-1.5 py-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-text-muted animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-text-muted animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-text-muted animate-bounce" />
                  </span>
                ) : (
                  m.content
                )}
              </div>
              {isUser && (
                <div className="w-7 h-7 shrink-0 rounded-full bg-surface-raised border border-border flex items-center justify-center text-xs font-semibold text-text-muted">
                  Y
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-border p-4">
        <div className="max-w-3xl mx-auto flex items-end gap-2 bg-surface border border-border rounded-2xl px-3 py-2 focus-within:border-primary/50 transition-colors">
          <textarea
            ref={composerRef}
            value={input}
            onChange={handleComposerChange}
            onKeyDown={handleComposerKeyDown}
            placeholder={`Message ${persona.name}...`}
            rows={1}
            style={{ height: `${composerHeight}px` }}
            className="flex-1 bg-transparent resize-none outline-none text-sm py-1.5 leading-relaxed"
          />
          <button
            onClick={send}
            disabled={streaming || !input.trim()}
            className="bg-primary text-white font-semibold text-sm px-4 py-1.5 rounded-xl transition hover:brightness-110 disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}