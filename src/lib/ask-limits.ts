// Rate limits for the Ask chat, to keep it on Gemini's free tier.
//
// Counters live in server memory, so a host running several instances allows
// (instances × cap). Google's free-tier quota still applies on top, and its 429
// is shown to the visitor as a "busy" message.

export const ASK_LIMITS = {
  maxQuestionChars: 500,
  // earlier answers are echoed back by the client, so allow more than a question
  maxMessageChars: 2000,
  maxTotalChars: 6000,
  maxMessages: 20,
  forwardMessages: 8,
  burstLimit: 5,
  burstWindowMs: 60_000,
  visitorDailyLimit: 25,
  // GEMINI_DAILY_CAP overrides this
  defaultSiteDailyCap: 200,
  maxOutputTokens: 600,
} as const;

type LimitResult =
  { ok: true } | { ok: false; code: "rate_limited" | "daily_cap"; retryAfterSeconds: number };

const MAX_TRACKED_VISITORS = 10_000;

// Pacific time, so the day rolls over with Google's own daily quota.
export function pacificDay(now: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function secondsUntilNextPacificDay(now: number): number {
  const today = pacificDay(now);
  // Step forward in 15-minute jumps until the date changes; cheap and DST-safe.
  let t = now;
  while (pacificDay(t) === today) t += 15 * 60_000;
  return Math.max(60, Math.ceil((t - now) / 1000));
}

export function createAskLimiter(options: { siteDailyCap?: number | undefined } = {}) {
  const siteDailyCap = options.siteDailyCap ?? ASK_LIMITS.defaultSiteDailyCap;
  let day = "";
  let siteCount = 0;
  const visitors = new Map<string, { daily: number; recent: number[] }>();

  function rollDay(now: number) {
    const d = pacificDay(now);
    if (d !== day) {
      day = d;
      siteCount = 0;
      visitors.clear();
    }
  }

  return {
    take(visitorId: string, now = Date.now()): LimitResult {
      rollDay(now);

      if (siteCount >= siteDailyCap) {
        return { ok: false, code: "daily_cap", retryAfterSeconds: secondsUntilNextPacificDay(now) };
      }

      let v = visitors.get(visitorId);
      if (!v) {
        if (visitors.size >= MAX_TRACKED_VISITORS) {
          // Drop the oldest entry so a flood of spoofed IPs can't grow memory forever.
          const oldest = visitors.keys().next().value;
          if (oldest !== undefined) visitors.delete(oldest);
        }
        v = { daily: 0, recent: [] };
        visitors.set(visitorId, v);
      }

      if (v.daily >= ASK_LIMITS.visitorDailyLimit) {
        return {
          ok: false,
          code: "rate_limited",
          retryAfterSeconds: secondsUntilNextPacificDay(now),
        };
      }

      v.recent = v.recent.filter((t) => now - t < ASK_LIMITS.burstWindowMs);
      if (v.recent.length >= ASK_LIMITS.burstLimit) {
        const retry = Math.ceil((ASK_LIMITS.burstWindowMs - (now - v.recent[0]!)) / 1000);
        return { ok: false, code: "rate_limited", retryAfterSeconds: Math.max(1, retry) };
      }

      v.recent.push(now);
      v.daily += 1;
      siteCount += 1;
      return { ok: true };
    },
  };
}

export function visitorIdFrom(request: Request): string {
  const h = request.headers;
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-real-ip") ||
    h.get("x-vercel-forwarded-for") ||
    forwarded ||
    "unknown"
  );
}
