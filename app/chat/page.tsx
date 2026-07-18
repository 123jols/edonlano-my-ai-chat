"use client";

import { useEffect, useRef, useState } from "react";

type Conversation = { id: string; title: string; updatedAt: string };
type Msg = { id?: string; role: "user" | "assistant"; content: string; model?: string };
type ModelId = "claude" | "openai" | "groq";

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState<ModelId>("groq");
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    refreshConversations();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function refreshConversations() {
    try {
      const res = await fetch("/api/conversations");
      if (!res.ok) {
        setConversations([]);
        return;
      }
      const data = await res.json();
      const nextConversations = Array.isArray(data) ? data : [];
      setConversations(nextConversations);
      if (!activeId && nextConversations.length > 0) selectConversation(nextConversations[0].id);
    } catch {
      setConversations([]);
    }
  }

  async function newConversation() {
    const res = await fetch("/api/conversations", { method: "POST" });
    const conv = await res.json();
    if (res.ok && conv?.id) {
      setConversations((c) => [conv, ...c]);
      setActiveId(conv.id);
      setMessages([]);
    }
  }

  async function selectConversation(id: string) {
    setActiveId(id);
    try {
      const res = await fetch(`/api/conversations/${id}`);
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      setMessages([]);
    }
  }

  async function deleteConversation(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    setConversations((c) => c.filter((x) => x.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  }

  async function send() {
    if (!input.trim() || streaming) return;

    let convId = activeId;
    if (!convId) {
      const res = await fetch("/api/conversations", { method: "POST" });
      const conv = await res.json();
      convId = conv.id;
      setActiveId(convId);
      setConversations((c) => [conv, ...c]);
    }

    const requestModel: ModelId = "groq";
    const userMsg: Msg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg, { role: "assistant", content: "", model: requestModel }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: convId, message: userMsg.content, model: requestModel }),
      });

      if (!res.ok) {
        let errorMessage = "Unable to send message right now.";
        try {
          const data = await res.json();
          const raw = data.error || errorMessage;
          if (typeof raw === "string" && raw.includes("x-api-key")) {
            errorMessage = "The AI provider rejected the API key. Please update your provider key in the environment and restart the app.";
          } else if (typeof raw === "string") {
            errorMessage = raw;
          }
        } catch {
          // ignore JSON parse issues and fall back to the default message
        }
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: errorMessage, model: requestModel };
          return copy;
        });
        setStreaming(false);
        return;
      }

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
          copy[copy.length - 1] = { role: "assistant", content: full, model: requestModel };
          return copy;
        });
      }

      setStreaming(false);
      refreshConversations();
      if (voiceOut && "speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(full);
        window.speechSynthesis.speak(utter);
      }
    } catch (error) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = {
          role: "assistant",
          content: error instanceof Error ? error.message : "Unable to send message right now.",
          model: requestModel,
        };
        return copy;
      });
      setStreaming(false);
    }
  }

  function toggleMic() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input isn't supported in this browser — try Chrome.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus(`Reading ${file.name}...`);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      setUploadStatus(`${file.name} added — ${data.chunks} chunks indexed`);
    } else {
      setUploadStatus(`Failed: ${data.error}`);
    }
    setTimeout(() => setUploadStatus(null), 4000);
    e.target.value = "";
  }

  return (
    <div className="flex h-screen bg-bg text-text">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-border bg-surface flex flex-col">
        <div className="p-4 border-b border-border">
          <button
            onClick={newConversation}
            className="w-full font-display text-sm font-medium py-2 px-3 rounded-md bg-surface-raised border border-border hover:border-accent-claude transition-colors"
          >
            + New chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => selectConversation(c.id)}
              className={`group flex items-center justify-between mx-2 px-3 py-2 rounded-md cursor-pointer text-sm truncate ${
                activeId === c.id ? "bg-surface-raised text-text" : "text-text-muted hover:bg-surface-raised/50"
              }`}
            >
              <span className="truncate">{c.title}</span>
              <button
                onClick={(e) => deleteConversation(c.id, e)}
                className="opacity-0 group-hover:opacity-100 text-danger text-xs ml-2 shrink-0"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-border">
          <h1 className="font-display text-sm text-text-muted tracking-wide">MY AI CHAT</h1>
          <div className="flex items-center gap-3">
            <div className="flex rounded-full border border-border overflow-hidden text-xs font-medium">
              <button
                onClick={() => setModel("claude")}
                className={`px-3 py-1.5 transition-colors ${
                  model === "claude" ? "bg-accent-claude text-bg" : "text-text-muted hover:text-text"
                }`}
              >
                Claude
              </button>
              <button
                onClick={() => setModel("openai")}
                className={`px-3 py-1.5 transition-colors ${
                  model === "openai" ? "bg-accent-openai text-bg" : "text-text-muted hover:text-text"
                }`}
              >
                ChatGPT
              </button>
              <button
                onClick={() => setModel("groq")}
                className={`px-3 py-1.5 transition-colors ${
                  model === "groq" ? "bg-accent-claude text-bg" : "text-text-muted hover:text-text"
                }`}
              >
                Groq
              </button>
            </div>
            <button
              onClick={() => setVoiceOut((v) => !v)}
              title="Read replies aloud"
              className={`text-xs px-2.5 py-1.5 rounded-full border border-border ${
                voiceOut ? "text-accent-claude border-accent-claude" : "text-text-muted"
              }`}
            >
              {voiceOut ? "🔊 Voice on" : "🔈 Voice off"}
            </button>
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-5 max-w-3xl w-full mx-auto">
          {messages.length === 0 && (
            <div className="h-full flex items-center justify-center text-text-muted text-sm">
              Start a conversation, upload a doc to chat with it, or use the mic.
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap border-l-2 ${
                  m.role === "user"
                    ? "bg-surface-raised border-border"
                    : `bg-surface ${m.model === "openai" ? "border-accent-openai" : "border-accent-claude"}`
                }`}
              >
                {m.content || (streaming && i === messages.length - 1 ? "…" : "")}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t border-border p-4">
          <div className="max-w-3xl mx-auto">
            {uploadStatus && <div className="text-xs text-text-muted mb-2">{uploadStatus}</div>}
            <div className="flex items-end gap-2 bg-surface border border-border rounded-lg px-3 py-2">
              <label className="cursor-pointer text-text-muted hover:text-text px-1" title="Upload a document">
                📎
                <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.docx,.txt,.md" />
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Message..."
                rows={1}
                className="flex-1 bg-transparent resize-none outline-none text-sm py-1.5 max-h-40"
              />
              <button
                onClick={toggleMic}
                title="Voice input"
                className={`px-2 py-1.5 rounded-md ${listening ? "text-danger" : "text-text-muted hover:text-text"}`}
              >
                {listening ? "⏹" : "🎙"}
              </button>
              <button
                onClick={send}
                disabled={streaming || !input.trim()}
                className="bg-accent-claude text-bg font-display text-sm font-medium px-4 py-1.5 rounded-md disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
