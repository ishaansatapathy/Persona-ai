"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { Persona } from "@/lib/personas";
import { HITESH_WELCOME } from "@/lib/prompts/hitesh";
import { PIYUSH_WELCOME } from "@/lib/prompts/piyush";
import { VideoCards } from "@/components/VideoCards";
import type { YouTubeVideo } from "@/lib/youtube";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  videos?: YouTubeVideo[];
}

interface ChatWindowProps {
  persona: Persona;
}

function getWelcomeMessage(p: Persona): string {
  if (p.id === "hitesh") return HITESH_WELCOME;
  return PIYUSH_WELCOME;
}

export function ChatWindow({ persona }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: getWelcomeMessage(persona),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsTyping(true);
    setError(null);

    const apiMessages = updatedMessages
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content }));

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personaId: persona.id,
          messages: apiMessages,
        }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply,
          videos: data.videos?.length ? data.videos : undefined,
        },
      ]);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      abortRef.current = null;
      setIsTyping(false);
    }
  }

  function handleStop() {
    abortRef.current?.abort();
    setIsTyping(false);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-ink-faint/30 bg-black/80 px-4 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <Link
              href="/"
              className="hand-body text-sm text-ink-muted underline-sketch transition-colors hover:text-ink"
            >
              ← back
            </Link>
            <h1 className="hand-title mt-1 text-2xl text-ink md:text-3xl">
              {persona.name}
            </h1>
            <p className="hand-body text-sm text-ink-muted italic">
              {persona.tagline}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">
        <div className="flex flex-1 flex-col gap-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-4 py-3 md:max-w-[75%] ${
                  msg.role === "user"
                    ? "sketch-border bg-ink/10 text-chalk"
                    : "sketch-border-muted bg-surface-raised/50 text-chalk-muted"
                }`}
              >
                {msg.role === "assistant" && (
                  <p className="hand-title mb-1 text-xs text-ink-muted">
                    {persona.name.split(" ")[0]}
                  </p>
                )}
                <p className="hand-body text-base leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
                {msg.videos && <VideoCards videos={msg.videos} />}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="sketch-border-muted bg-surface-raised/50 px-4 py-3">
                <p className="hand-title text-sm text-ink-muted">
                  {persona.name.split(" ")[0]} is typing
                  <span className="inline-flex gap-0.5 ml-1">
                    <span className="animate-pulse">.</span>
                    <span className="animate-pulse [animation-delay:150ms]">.</span>
                    <span className="animate-pulse [animation-delay:300ms]">.</span>
                  </span>
                </p>
              </div>
            </div>
          )}

          {error && (
            <p className="hand-body text-center text-sm text-ink-muted">
              {error}
            </p>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="sticky bottom-0 border-t border-ink-faint/30 bg-black/90 px-4 py-4 backdrop-blur-md">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-3xl gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type your question..."
            className="hand-body sketch-border-muted flex-1 bg-surface px-4 py-3 text-base text-chalk placeholder:text-chalk-muted/50 outline-none focus:border-ink-muted"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="sketch-border hand-title px-6 py-3 text-lg text-ink transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-30"
          >
            send
          </button>
          {isTyping && (
            <button
              type="button"
              onClick={handleStop}
              className="sketch-border-muted hand-title px-6 py-3 text-lg text-ink-muted transition-opacity hover:text-ink hover:opacity-80"
            >
              stop
            </button>
          )}
        </form>
      </footer>
    </div>
  );
}
