import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ASK_LIMITS } from "@/lib/ask-limits";
import { QUICK_ANSWERS } from "@/lib/quick-answers";

type Msg = { role: "user" | "assistant"; content: string };
type ChatError = { message: string; fallback: boolean };

const MAX_QUESTION_CHARS = ASK_LIMITS.maxQuestionChars;
// Retrying soon won't help with these, so point to the quick answers and the CV instead.
const FALLBACK_CODES = new Set(["rate_limited", "daily_cap", "quota", "unavailable"]);

class AskError extends Error {
  constructor(
    message: string,
    readonly fallback = false,
  ) {
    super(message);
  }
}

export function AskChat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  // Once the AI limit is hit, keep the quick answers on screen for the rest of the visit.
  const [limited, setLimited] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Focus only once the box is actually on screen: focusing on mount yanked the
  // whole page down to the chat before anyone had seen the hero.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          inputRef.current?.focus({ preventScroll: true });
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  // Chips answer from written text in the browser: instant, free, and still
  // available when the AI limit is reached.
  const quickAnswer = (q: (typeof QUICK_ANSWERS)[number]) => {
    if (busy) return;
    setError(null);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: q.question },
      { role: "assistant", content: q.answer },
    ]);
  };

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    if (question.length > MAX_QUESTION_CHARS) {
      setError({
        message: `Please keep questions under ${MAX_QUESTION_CHARS} characters.`,
        fallback: false,
      });
      return;
    }

    const next: Msg[] = [...messages, { role: "user", content: question }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        const code =
          typeof data?.code === "string"
            ? data.code
            : res.status === 429
              ? "rate_limited"
              : "unavailable";
        throw new AskError(
          data?.error || "The assistant is unavailable right now.",
          FALLBACK_CODES.has(code),
        );
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let answer = "";

      const append = (delta: string) => {
        answer += delta;
        const snapshot = answer;
        setMessages((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last?.role === "assistant")
            copy[copy.length - 1] = { role: "assistant", content: snapshot };
          return copy;
        });
      };

      let finished = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const event = JSON.parse(payload);
            if (event.type === "delta" && typeof event.text === "string") {
              append(event.text);
            } else if (event.type === "done") {
              finished = true;
            } else if (event.type === "error") {
              throw new AskError("The assistant could not finish that answer. Please try again.");
            }
          } catch (e) {
            if (e instanceof SyntaxError) continue; // line split mid-JSON, the rest is in the next chunk
            throw e;
          }
        }
        if (finished) {
          reader.cancel().catch(() => {});
          break;
        }
      }

      if (!answer) throw new AskError("The assistant returned an empty answer. Please try again.");
    } catch (e) {
      setMessages((prev) =>
        prev.filter((m, i) => !(i === prev.length - 1 && m.role === "assistant" && !m.content)),
      );
      if (e instanceof AskError && e.fallback) setLimited(true);
      setError(
        e instanceof AskError
          ? { message: e.message, fallback: e.fallback }
          : {
              message: "Couldn't reach the assistant. Check your connection and try again.",
              fallback: false,
            },
      );
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded border border-ink bg-card">
      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-5 md:p-6">
        {messages.length === 0 && (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Ask anything about my projects, stack, experience or availability. Answers come from
              my case studies and portfolio, written by an AI assistant that only knows what's on
              this site.
            </p>
            <QuickChips onPick={quickAnswer} disabled={busy} />
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] rounded-lg bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                {m.content}
              </p>
            </div>
          ) : (
            <div
              key={i}
              className="max-w-[95%] text-sm leading-relaxed [&_li]:ml-4 [&_li]:list-disc [&_p]:mb-2 [&_strong]:font-semibold"
            >
              {m.content ? (
                <ReactMarkdown>{m.content}</ReactMarkdown>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                  Thinking
                </span>
              )}
            </div>
          ),
        )}

        {error && (
          <div
            role="status"
            className="space-y-3 rounded border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
          >
            <p>
              {error.message}
              {error.fallback && (
                <>
                  {" "}
                  You can still tap a quick answer, or read the full{" "}
                  <a href="/cv" className="underline underline-offset-2 hover:text-primary">
                    CV
                  </a>
                  .
                </>
              )}
            </p>
          </div>
        )}

        {limited && messages.length > 0 && <QuickChips onPick={quickAnswer} disabled={busy} />}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          rows={1}
          maxLength={MAX_QUESTION_CHARS}
          placeholder="Ask about my work…"
          aria-label="Ask about Akash's work"
          className="max-h-32 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-full bg-primary px-4 py-2 font-mono text-xs uppercase tracking-wider text-primary-foreground hover:opacity-90 disabled:opacity-40"
        >
          {busy ? "…" : "Ask"}
        </button>
      </form>
    </div>
  );
}

function QuickChips({
  onPick,
  disabled,
}: {
  onPick: (q: (typeof QUICK_ANSWERS)[number]) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {QUICK_ANSWERS.map((q) => (
        <button
          key={q.question}
          type="button"
          disabled={disabled}
          onClick={() => onPick(q)}
          className="rounded-full border border-border px-3 py-1.5 text-left font-mono text-xs hover:border-primary hover:text-primary disabled:opacity-40"
        >
          {q.question}
        </button>
      ))}
    </div>
  );
}
