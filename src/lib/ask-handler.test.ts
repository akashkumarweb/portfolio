import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_GEMINI_MODEL, handleAsk, resetAskLimiterForTests } from "@/lib/ask-handler";
import { ASK_LIMITS, createAskLimiter, pacificDay } from "@/lib/ask-limits";

const ENV = { GEMINI_API_KEY: "test-key" };

function ask(messages: unknown, ip = "1.2.3.4") {
  return new Request("http://localhost/api/ask", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ messages }),
  });
}

const question = [{ role: "user", content: "What is his notice period?" }];

function sseResponse(chunks: string[]) {
  const enc = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(c) {
        for (const ch of chunks) c.enqueue(enc.encode(ch));
        c.close();
      },
    }),
    { status: 200, headers: { "content-type": "text/event-stream" } },
  );
}

const geminiChunk = (text: string) =>
  `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\r\n\r\n`;

async function events(res: Response) {
  const text = await res.text();
  return text
    .split("\n")
    .filter((l) => l.startsWith("data:"))
    .map((l) => JSON.parse(l.slice(5)));
}

beforeEach(() => {
  resetAskLimiterForTests();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("handleAsk", () => {
  it("streams Gemini text as delta events and ends with done", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(sseResponse([geminiChunk("One month"), geminiChunk(" notice.")]));
    const res = await handleAsk(ask(question), ENV, fetchMock);

    expect(res.status).toBe(200);
    expect(await events(res)).toEqual([
      { type: "delta", text: "One month" },
      { type: "delta", text: " notice." },
      { type: "done" },
    ]);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain(`/models/${DEFAULT_GEMINI_MODEL}:streamGenerateContent?alt=sse`);
    expect(init.headers["x-goog-api-key"]).toBe("test-key");
    expect(url).not.toContain("test-key");
    const body = JSON.parse(init.body);
    expect(body.contents).toEqual([
      { role: "user", parts: [{ text: "What is his notice period?" }] },
    ]);
    expect(body.generationConfig.maxOutputTokens).toBe(ASK_LIMITS.maxOutputTokens);
  });

  it("uses GEMINI_MODEL when set", async () => {
    const fetchMock = vi.fn().mockResolvedValue(sseResponse([geminiChunk("Hi")]));
    await handleAsk(ask(question), { ...ENV, GEMINI_MODEL: "gemini-x-flash" }, fetchMock);
    expect(fetchMock.mock.calls[0]![0]).toContain("/models/gemini-x-flash:");
  });

  it("returns 503 without calling Gemini when the key is missing", async () => {
    const fetchMock = vi.fn();
    const res = await handleAsk(ask(question), {}, fetchMock);
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("unavailable");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects questions over the length limit", async () => {
    const fetchMock = vi.fn();
    const res = await handleAsk(
      ask([{ role: "user", content: "x".repeat(ASK_LIMITS.maxQuestionChars + 1) }]),
      ENV,
      fetchMock,
    );
    expect(res.status).toBe(413);
    expect((await res.json()).code).toBe("too_long");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects bad message shapes", async () => {
    for (const bad of [
      [],
      "hi",
      [{ role: "system", content: "x" }],
      [{ role: "assistant", content: "x" }],
    ]) {
      const res = await handleAsk(ask(bad), ENV, vi.fn());
      expect(res.status).toBe(400);
    }
  });

  it("rate limits one visitor after a burst but not another visitor", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => sseResponse([geminiChunk("ok")]));
    for (let i = 0; i < ASK_LIMITS.burstLimit; i++) {
      expect((await handleAsk(ask(question), ENV, fetchMock)).status).toBe(200);
    }
    const limited = await handleAsk(ask(question), ENV, fetchMock);
    expect(limited.status).toBe(429);
    expect((await limited.json()).code).toBe("rate_limited");
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);

    expect((await handleAsk(ask(question, "5.6.7.8"), ENV, fetchMock)).status).toBe(200);
  });

  it("stops at the site-wide daily cap", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => sseResponse([geminiChunk("ok")]));
    const env = { ...ENV, GEMINI_DAILY_CAP: "2" };
    expect((await handleAsk(ask(question, "a"), env, fetchMock)).status).toBe(200);
    expect((await handleAsk(ask(question, "b"), env, fetchMock)).status).toBe(200);
    const capped = await handleAsk(ask(question, "c"), env, fetchMock);
    expect(capped.status).toBe(429);
    expect((await capped.json()).code).toBe("daily_cap");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("maps a Gemini 429 to a friendly quota error", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response("RESOURCE_EXHAUSTED", { status: 429 }));
    const res = await handleAsk(ask(question), ENV, fetchMock);
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ code: "quota" });
  });

  it("maps other Gemini failures and network errors to unavailable", async () => {
    let res = await handleAsk(
      ask(question),
      ENV,
      vi.fn().mockResolvedValue(new Response("bad key", { status: 400 })),
    );
    expect(res.status).toBe(503);
    res = await handleAsk(
      ask(question, "9.9.9.9"),
      ENV,
      vi.fn().mockRejectedValue(new Error("offline")),
    );
    expect(res.status).toBe(503);
  });

  it("sends an error event when Gemini blocks the prompt or returns nothing", async () => {
    const blocked = `data: ${JSON.stringify({ promptFeedback: { blockReason: "SAFETY" } })}\n\n`;
    let res = await handleAsk(
      ask(question),
      ENV,
      vi.fn().mockResolvedValue(sseResponse([blocked])),
    );
    expect(await events(res)).toEqual([{ type: "error" }]);
    res = await handleAsk(
      ask(question, "2.2.2.2"),
      ENV,
      vi.fn().mockResolvedValue(sseResponse([])),
    );
    expect(await events(res)).toEqual([{ type: "error" }]);
  });

  it("only forwards the latest messages, starting with a user turn", async () => {
    const fetchMock = vi.fn().mockResolvedValue(sseResponse([geminiChunk("ok")]));
    const long = Array.from({ length: 11 }, (_, i) => ({
      role: i % 2 ? "assistant" : "user",
      content: `m${i}`,
    }));
    await handleAsk(ask(long), ENV, fetchMock);
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(body.contents.length).toBeLessThanOrEqual(ASK_LIMITS.forwardMessages);
    expect(body.contents[0].role).toBe("user");
    expect(body.contents.at(-1)).toEqual({ role: "user", parts: [{ text: "m10" }] });
  });
});

describe("createAskLimiter", () => {
  it("resets counts when the Pacific day changes", () => {
    const limiter = createAskLimiter({ siteDailyCap: 1 });
    const t = Date.UTC(2026, 11, 1, 20, 0); // 12:00 Pacific
    expect(limiter.take("a", t).ok).toBe(true);
    expect(limiter.take("b", t + 1000).ok).toBe(false);
    const nextDay = t + 13 * 3600_000; // 01:00 Pacific next day
    expect(pacificDay(nextDay)).not.toBe(pacificDay(t));
    expect(limiter.take("b", nextDay).ok).toBe(true);
  });
});
