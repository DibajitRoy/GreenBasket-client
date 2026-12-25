"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useApp } from "@/components/AppProvider";

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
};

export default function AiAssistant() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: "What would you like to cook, plan or shop for this week?" },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMessage("");
    setLoading(false);
    setMessages([
      { role: "assistant", text: "What would you like to cook, plan or shop for this week?" },
    ]);
  }, [user?.id]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    const submittedMessage = message.trim();
    setMessage("");
    setMessages((current) => [...current, { role: "user", text: submittedMessage }]);
    setLoading(true);
    try {
      const data = await api<{ reply: string }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: submittedMessage,
          history: messages.slice(-8),
        }),
      });
      setMessages((current) => [...current, { role: "assistant", text: data.reply }]);
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        setMessages((current) => [...current, { role: "assistant", text: "AI usage limit reached. Please wait a moment and try again." }]);
        return;
      }
      setMessages((current) => [
        ...current,
        { role: "assistant", text: error instanceof Error ? error.message : "The assistant is unavailable" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`ai-assistant ${open ? "ai-open" : ""}`}>
      {open && (
        <div className="ai-panel">
          <div className="ai-heading">
            <div className="ai-heading-main"><span className="ai-avatar">G</span><div><strong>Grocery assistant</strong><small><i /> Online · Gemini</small></div></div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">×</button>
          </div>
          <div className="ai-messages">
            {messages.length === 1 && (
              <div className="ai-suggestions">
                <button type="button" onClick={() => setMessage("Plan a healthy weekly grocery list")}>Weekly grocery plan</button>
                <button type="button" onClick={() => setMessage("Suggest a quick healthy dinner")}>Dinner ideas</button>
              </div>
            )}
            {messages.map((item, index) => (
              <p className={`ai-reply ai-${item.role === "assistant" ? "from-assistant" : "user"}`} key={`${item.role}-${index}`}>
                {item.role === "assistant" && <span className="ai-reply-mark">G</span>}
                <span>{item.text}</span>
              </p>
            ))}
            {loading && <p className="ai-reply ai-assistant-loading">Thinking…</p>}
          </div>
          <form onSubmit={submit}><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask about groceries…" aria-label="Ask the grocery assistant"/><button type="submit" disabled={loading || !message.trim()} aria-label="Send message">→</button></form>
        </div>
      )}
      <button className="ai-button" type="button" onClick={() => setOpen((value) => !value)} aria-label="Open grocery assistant">
        <span className="ai-launcher-icon">✦</span>
        <span className="ai-launcher-label">Ask AI</span>
      </button>
    </div>
  );
}
