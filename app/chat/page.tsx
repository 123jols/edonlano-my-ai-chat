"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type MouseEvent } from "react";

type Conversation = { id: string; title: string; updatedAt: string };
type Msg = { id?: string; role: "user" | "assistant"; content: string; model?: string };
type ModelId = "groq";

type PaneSide = "left" | "right" | null;

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: { [index: number]: { [index: number]: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [leftWidth, setLeftWidth] = useState(292);
  const [rightWidth, setRightWidth] = useState(320);
  const [draggingSide, setDraggingSide] = useState<PaneSide>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [composerHeight, setComposerHeight] = useState(56);

  const scrollRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const requestModel: ModelId = "groq";

  useEffect(() => {
    refreshConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (event.key === "Escape") {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown as unknown as EventListener);
    return () => window.removeEventListener("keydown", handleKeyDown as unknown as EventListener);
  }, []);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const onScroll = () => {
      const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 180;
      setShowScrollButton(!nearBottom);
    };
    onScroll();
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, [messages, streaming]);

  useEffect(() => {
    if (!scrollRef.current) return;
    const node = scrollRef.current;
    requestAnimationFrame(() => {
      node.scrollTo({ top: node.scrollHeight, behavior: "smooth" });
    });
  }, [messages, streaming]);

  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      if (draggingSide === "left") {
        setLeftWidth(Math.max(220, Math.min(360, event.clientX)));
      }
      if (draggingSide === "right") {
        setRightWidth(Math.max(260, Math.min(420, window.innerWidth - event.clientX)));
      }
    };
    const onMouseUp = () => setDraggingSide(null);

    if (draggingSide) {
      window.addEventListener("mousemove", onMouseMove as unknown as EventListener);
      window.addEventListener("mouseup", onMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", onMouseMove as unknown as EventListener);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [draggingSide]);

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
      setCommandPaletteOpen(false);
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

  async function deleteConversation(id: string, e: MouseEvent) {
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

    const userMsg: Msg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg, { role: "assistant", content: "", model: requestModel }]);
    setInput("");
    setComposerHeight(56);
    if (composerRef.current) {
      composerRef.current.style.height = "56px";
    }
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
      let lastFlush = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        const now = Date.now();
        if (now - lastFlush > 40) {
          setMessages((m) => {
            const copy = [...m];
            copy[copy.length - 1] = { role: "assistant", content: full, model: requestModel };
            return copy;
          });
          lastFlush = now;
        }
      }
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: full, model: requestModel };
        return copy;
      });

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
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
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
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  async function handleFileUpload(file?: File | null) {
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
  }

  function handleUploadChange(event: ChangeEvent<HTMLInputElement>) {
    handleFileUpload(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleComposerChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setInput(event.target.value);
    const nextHeight = Math.min(160, Math.max(56, event.target.scrollHeight));
    setComposerHeight(nextHeight);
  }

  const filteredConversations = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#080B14] text-[#F8FAFC]">
      <aside
        className="hidden lg:flex shrink-0 flex-col border-r border-white/10 bg-[rgba(10,14,24,0.96)] backdrop-blur-xl"
        style={{ width: leftCollapsed ? 88 : leftWidth }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div className={`flex items-center gap-3 ${leftCollapsed ? "justify-center" : ""}`}>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-[linear-gradient(135deg,rgba(255,255,255,0.14),rgba(125,139,204,0.16))] text-sm font-semibold text-slate-100 shadow-[0_10px_24px_rgba(0,0,0,0.2)]">
              J
            </div>
            {!leftCollapsed && <div>
              <div className="font-display text-sm font-semibold tracking-[0.24em] text-white">JLSS</div>
              <div className="text-[11px] text-slate-400">Studio workspace</div>
            </div>}
          </div>
          <button
            onClick={() => setLeftCollapsed((value) => !value)}
            className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:border-cyan-400/40 hover:text-cyan-200"
          >
            {leftCollapsed ? "›" : "‹"}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          {!leftCollapsed && (
            <>
              <button
                onClick={newConversation}
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[linear-gradient(135deg,rgba(255,255,255,0.10),rgba(125,139,204,0.12))] px-3 py-3 text-sm font-semibold text-slate-100 shadow-[0_10px_24px_rgba(0,0,0,0.16)] transition hover:-translate-y-0.5"
              >
                <span>✦</span> New note
              </button>

              <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">Search</div>
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Find chat"
                  className="w-full rounded-xl border border-white/10 bg-[#111827] px-3 py-2 text-sm text-slate-200 outline-none ring-0"
                />
              </div>

              <div className="mb-4 space-y-2">
                <div className="px-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">Pinned</div>
                {[
                  "Study plan",
                  "React architecture",
                  "UX review notes",
                ].map((item) => (
                  <button key={item} className="flex w-full items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-left text-sm text-slate-300 transition hover:bg-white/[0.06]">
                    <span className="text-cyan-300">●</span>
                    {item}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="px-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">Conversations</div>
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => selectConversation(conversation.id)}
                    className={`group flex cursor-pointer items-center justify-between rounded-2xl border px-3 py-2.5 text-sm transition ${
                      activeId === conversation.id
                        ? "border-cyan-400/30 bg-white/[0.08] text-white"
                        : "border-transparent bg-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-slate-200"
                    }`}
                  >
                    <span className="truncate pr-3">{conversation.title}</span>
                    <button
                      onClick={(event) => deleteConversation(conversation.id, event)}
                      className="opacity-0 transition group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-400/20 text-sm font-semibold text-cyan-200">E</div>
            {!leftCollapsed && <div className="min-w-0">
              <div className="truncate text-sm font-medium text-white">Eduard</div>
              <div className="truncate text-xs text-slate-400">Premium workspace</div>
            </div>}
          </div>
        </div>

        <div
          className="absolute top-0 bottom-0 right-0 w-2 cursor-col-resize bg-transparent"
          onMouseDown={() => setDraggingSide("left")}
        />
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/10 bg-[rgba(8,11,20,0.9)] px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/30 bg-[linear-gradient(135deg,rgba(0,229,255,0.22),rgba(79,140,255,0.2))] text-sm font-semibold text-cyan-200 shadow-[0_0_18px_rgba(0,229,255,0.22)]">
              J
            </div>
            <div>
            <div className="font-display text-base font-semibold tracking-[0.24em] text-white">JLSS</div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Online • Focus mode
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <button className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-400/30 hover:text-white">
              Workspace
            </button>
            <button className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-400/30 hover:text-white">
              🔔
            </button>
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-300 transition hover:border-cyan-400/30 hover:text-white"
            >
              ⌘K
            </button>
            <button
              onClick={() => setVoiceOut((value) => !value)}
              className={`rounded-2xl border px-3 py-2 text-sm transition ${voiceOut ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200" : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/30 hover:text-white"}`}
            >
              {voiceOut ? "◉ Voice" : "◌ Voice"}
            </button>
            <div className="ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-semibold text-cyan-200">
              E
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          <section className="flex min-w-0 flex-1 flex-col">
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
              <div className="mx-auto flex w-full max-w-[860px] flex-col gap-4">
                {messages.length === 0 && (
                  <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.24)]">
                    <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-400">Focused workspace</div>
                    <h2 className="mb-3 font-display text-2xl font-semibold text-white">A calmer way to think, plan, and build.</h2>
                    <p className="mx-auto max-w-2xl text-sm leading-7 text-slate-400">
                      Start with a note, a document, or a question. Keep the flow moving without the noise of a typical chat experience.
                    </p>
                  </div>
                )}

                {messages.map((message, index) => (
                  <div key={`${message.role}-${index}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`w-full max-w-[78%] rounded-[24px] border px-4 py-4 shadow-[0_12px_32px_rgba(0,0,0,0.14)] sm:px-5 ${message.role === "user" ? "border-white/10 bg-[rgba(255,255,255,0.08)] text-slate-100" : "border-white/8 bg-[rgba(255,255,255,0.04)] text-slate-200"}`}>
                      <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-slate-500">
                        {message.role === "user" ? "You" : "Note"}
                      </div>
                      <div className="whitespace-pre-wrap text-[15px] leading-7 text-slate-200/95">
                        {message.content || (streaming && index === messages.length - 1 ? "Thinking…" : "")}
                      </div>
                    </div>
                  </div>
                ))}

                {streaming && messages.length > 0 && messages[messages.length - 1].role === "assistant" && !messages[messages.length - 1].content && (
                  <div className="flex justify-start">
                    <div className="w-full max-w-[78%] rounded-[24px] border border-white/10 bg-[rgba(255,255,255,0.04)] px-4 py-4 text-sm text-slate-300 shadow-[0_12px_32px_rgba(0,0,0,0.14)]">
                      <div className="mb-3 text-[11px] uppercase tracking-[0.24em] text-slate-500">Workspace</div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-slate-400" />
                        <span className="animate-pulse">Preparing a thoughtful response</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {showScrollButton && (
              <button
                onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })}
                className="absolute bottom-32 right-6 rounded-full border border-cyan-400/30 bg-[rgba(8,11,20,0.95)] px-3 py-2 text-sm text-cyan-200 shadow-[0_14px_36px_rgba(0,0,0,0.28)]"
              >
                ↓ New messages
              </button>
            )}

            <div className="border-t border-white/10 bg-[rgba(8,11,20,0.9)] p-4 backdrop-blur-xl">
              <div className="mx-auto flex w-full max-w-[860px] flex-col gap-3 rounded-[28px] border border-white/10 bg-[rgba(255,255,255,0.05)] p-3 shadow-[0_20px_60px_rgba(0,0,0,0.24)]">
                {uploadStatus && <div className="px-2 text-xs text-cyan-200">{uploadStatus}</div>}
                <div
                  className={`rounded-[22px] border border-dashed px-3 py-3 transition ${isDraggingOver ? "border-cyan-400/40 bg-cyan-400/10" : "border-white/10 bg-black/20"}`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDraggingOver(true);
                  }}
                  onDragLeave={() => setIsDraggingOver(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setIsDraggingOver(false);
                    handleFileUpload(event.dataTransfer.files?.[0]);
                  }}
                >
                  <div className="flex items-end gap-2">
                    <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-lg transition hover:border-cyan-400/40 hover:text-cyan-200" title="Attach a document">
                      📎
                      <input type="file" className="hidden" onChange={handleUploadChange} accept=".pdf,.docx,.txt,.md" />
                    </label>
                    <textarea
                      ref={composerRef}
                      value={input}
                      onChange={handleComposerChange}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          send();
                        }
                      }}
                      placeholder="Capture an idea..."
                      className="min-h-[56px] flex-1 resize-none bg-transparent px-1 py-1 text-sm leading-7 text-slate-100 outline-none"
                      style={{ height: `${composerHeight}px` }}
                    />
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        onClick={toggleMic}
                        className={`flex h-10 w-10 items-center justify-center rounded-2xl border text-sm transition ${listening ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-200" : "border-white/10 bg-white/[0.04] hover:border-cyan-400/40 hover:text-cyan-200"}`}
                      >
                        🎤
                      </button>
                      <button className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-sm transition hover:border-cyan-400/40 hover:text-cyan-200">
                        ⌘
                      </button>
                      <button
                        onClick={send}
                        disabled={streaming || !input.trim()}
                        className="rounded-2xl border border-white/15 bg-[linear-gradient(135deg,rgba(255,255,255,0.18),rgba(125,139,204,0.18))] px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:brightness-110 disabled:opacity-40"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {!rightCollapsed && (
            <aside className="hidden xl:flex shrink-0 flex-col border-l border-white/10 bg-[rgba(10,14,24,0.96)] backdrop-blur-xl" style={{ width: rightWidth }}>
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                <div>
                  <div className="text-sm font-semibold text-white">Workspace context</div>
                  <div className="text-xs text-slate-400">Notes, files, and momentum</div>
                </div>
                <button onClick={() => setRightCollapsed(true)} className="rounded-full border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:border-cyan-400/40 hover:text-cyan-200">›</button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-slate-500">Documents</div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-slate-300">Algorithms Notes.pdf</div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-slate-500">Current project</div>
                  <div className="text-sm text-slate-300">AI study assistant for CS students</div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-slate-500">Quick actions</div>
                  <div className="space-y-2 text-sm text-slate-300">
                    <button className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-3 py-2 transition hover:border-cyan-400/30">Summarize this PDF</button>
                    <button className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-3 py-2 transition hover:border-cyan-400/30">Create a quiz</button>
                    <button className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-3 py-2 transition hover:border-cyan-400/30">Generate roadmap</button>
                  </div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
                  <div className="mb-2 text-[11px] uppercase tracking-[0.24em] text-slate-500">Study progress</div>
                  <div className="h-2 rounded-full bg-black/30">
                    <div className="h-2 w-[72%] rounded-full bg-[linear-gradient(90deg,#00E5FF,#4F8CFF)]" />
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 p-3">
                <button className="flex w-full items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2.5 text-sm text-cyan-200">Open workspace settings</button>
              </div>

              <div
                className="absolute top-0 bottom-0 left-0 w-2 cursor-col-resize bg-transparent"
                onMouseDown={() => setDraggingSide("right")}
              />
            </aside>
          )}

          {rightCollapsed && (
            <button
              onClick={() => setRightCollapsed(false)}
              className="hidden xl:flex h-12 w-12 items-center justify-center self-center rounded-full border border-white/10 bg-[rgba(10,14,24,0.95)] text-slate-400 shadow-[0_14px_36px_rgba(0,0,0,0.28)]"
            >
              ‹
            </button>
          )}
        </div>
      </main>

      {commandPaletteOpen && (
        <div className="absolute inset-0 z-40 flex items-start justify-center bg-[rgba(3,7,18,0.72)] px-4 py-16 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-[28px] border border-white/10 bg-[#0F172A]/95 p-4 shadow-[0_30px_100px_rgba(0,0,0,0.45)]">
            <div className="mb-3 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-sm text-slate-300">
              <span>Search commands and chats</span>
              <button onClick={() => setCommandPaletteOpen(false)} className="text-slate-500">Esc</button>
            </div>
            <div className="space-y-2">
              {[
                "New chat",
                "Open study workspace",
                "Upload PDF",
                "Toggle voice",
              ].map((item) => (
                <button key={item} className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3 text-left text-sm text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/[0.06]">
                  {item}
                  <span className="text-slate-500">↗</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
