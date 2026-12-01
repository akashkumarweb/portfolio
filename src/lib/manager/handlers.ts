// Server handlers for the /manager lock and its stats:
//   POST /api/manager/login   { password }  -> sets the session cookie
//   POST /api/manager/logout                -> clears it
//   GET  /api/manager/stats?days=30         -> numbers from GoatCounter (needs the cookie)

import { GOATCOUNTER_CODE } from "@/lib/analytics";
import { visitorIdFrom } from "@/lib/ask-limits";
import {
  MIN_PASSWORD_LENGTH,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  createAttemptLimiter,
  createSession,
  passwordMatches,
  readCookie,
  sessionCookie,
  verifySession,
} from "@/lib/manager/auth";
import {
  GoatCounterError,
  createGoatCounterClient,
  type ManagerStats,
} from "@/lib/manager/goatcounter-api";

type Env = Record<string, string | undefined>;
type Deps = { env?: Env; now?: number; fetch?: typeof fetch };

export const RANGES = [7, 30, 90, 365] as const;
const HEADERS = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
};
const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { ...HEADERS, ...extra } });

/** 5 wrong passwords per IP per 15 minutes. */
let limiter = createAttemptLimiter(5, 15 * 60_000);
const cache = new Map<string, { at: number; stats: ManagerStats }>();
const CACHE_MS = 60_000;

export function resetManagerForTests() {
  limiter = createAttemptLimiter(5, 15 * 60_000);
  cache.clear();
}

function password(env: Env): string | null {
  const p = env["MANAGER_PASSWORD"];
  return p && p.length >= MIN_PASSWORD_LENGTH ? p : null;
}

const NOT_CONFIGURED = `The manager page is locked until MANAGER_PASSWORD (${MIN_PASSWORD_LENGTH}+ characters) is set on the server.`;

// Belt and braces with the SameSite=Strict cookie.
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = (
      request.headers.get("x-forwarded-host") ??
      request.headers.get("host") ??
      new URL(request.url).host
    )
      .split(",")[0]!
      .trim()
      .toLowerCase();
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

async function isSignedIn(request: Request, deps: Deps = {}): Promise<boolean> {
  const pw = password(deps.env ?? process.env);
  return !!pw && verifySession(readCookie(request, SESSION_COOKIE), pw, deps.now);
}

export async function handleLogin(request: Request, deps: Deps = {}): Promise<Response> {
  const env = deps.env ?? process.env;
  const now = deps.now ?? Date.now();
  const pw = password(env);
  if (!pw) return json({ error: NOT_CONFIGURED, code: "not_configured" }, 503);
  if (!sameOrigin(request)) return json({ error: "Bad request.", code: "invalid" }, 400);

  const ip = visitorIdFrom(request);
  const wait = limiter.retryAfter(ip, now);
  if (wait > 0) {
    return json(
      {
        error: `Too many attempts. Try again in ${Math.ceil(wait / 60)} minutes.`,
        code: "rate_limited",
      },
      429,
      {
        "retry-after": String(wait),
      },
    );
  }

  let given = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body.password === "string" && body.password.length <= 512) given = body.password;
  } catch {
    /* fall through as a wrong password */
  }

  if (!given || !(await passwordMatches(given, pw))) {
    limiter.fail(ip, now);
    return json({ error: "Wrong password.", code: "unauthorized" }, 401);
  }

  limiter.clear(ip);
  const token = await createSession(pw, now);
  return json({ ok: true }, 200, {
    "set-cookie": sessionCookie(request, token, Math.floor(SESSION_TTL_MS / 1000)),
  });
}

export function handleLogout(request: Request): Response {
  if (!sameOrigin(request)) return json({ error: "Bad request.", code: "invalid" }, 400);
  return json({ ok: true }, 200, {
    "set-cookie": sessionCookie(request, "", 0),
  });
}

export async function handleStats(request: Request, deps: Deps = {}): Promise<Response> {
  const env = deps.env ?? process.env;
  const now = deps.now ?? Date.now();
  if (!password(env)) return json({ error: NOT_CONFIGURED, code: "not_configured" }, 503);
  if (!(await isSignedIn(request, { env, now })))
    return json({ error: "Please unlock first.", code: "unauthorized" }, 401);

  const code = (env["GOATCOUNTER_CODE"] || env["VITE_GOATCOUNTER_CODE"] || GOATCOUNTER_CODE)
    .trim()
    .toLowerCase();
  const token = env["GOATCOUNTER_API_TOKEN"]?.trim();
  if (!/^[a-z0-9-]{2,50}$/.test(code) || !token) {
    return json(
      {
        error: "Add GOATCOUNTER_API_TOKEN to the server's environment to see numbers here.",
        code: "no_goatcounter",
      },
      503,
    );
  }

  const asked = Number.parseInt(new URL(request.url).searchParams.get("days") ?? "30", 10);
  const days = (RANGES as readonly number[]).includes(asked) ? asked : 30;
  const hit = cache.get(`${code}|${days}`);
  if (hit && now - hit.at < CACHE_MS) return json(hit.stats);

  try {
    const stats = await createGoatCounterClient({
      code,
      token,
      fetch: deps.fetch,
    }).stats(days, now);
    cache.set(`${code}|${days}`, { at: now, stats });
    return json(stats);
  } catch (err) {
    console.error("GoatCounter API error:", err);
    const msg =
      err instanceof GoatCounterError && (err.status === 401 || err.status === 403)
        ? "GoatCounter refused the API token. Check GOATCOUNTER_API_TOKEN has the “Read statistics” permission."
        : "Couldn't load numbers from GoatCounter. Try again in a minute.";
    return json({ error: msg, code: "upstream" }, 502);
  }
}
