// Password lock for /manager. Login sets a signed, httpOnly cookie, so there is no
// session store. Web Crypto only, so it runs on Node, Bun and edge runtimes.

export const SESSION_COOKIE = "mgr_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const MIN_PASSWORD_LENGTH = 12;

const enc = new TextEncoder();

async function sha256(input: string): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(input)));
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

// Hashing both sides first gives equal-length inputs for the constant-time compare.
export async function passwordMatches(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  return equalBytes(a, b);
}

async function hmac(secret: string, message: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    await sha256(`manager-session|${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

// Token is "expiry.signature". The key comes from the password, so changing it signs everyone out.
export async function createSession(password: string, now = Date.now()): Promise<string> {
  const exp = String(now + SESSION_TTL_MS);
  return `${exp}.${toHex(await hmac(password, `v1|${exp}`))}`;
}

export async function verifySession(
  token: string | null | undefined,
  password: string,
  now = Date.now(),
): Promise<boolean> {
  if (!token) return false;
  const m = /^(\d{13,})\.([0-9a-f]{64})$/.exec(token);
  if (!m) return false;
  const exp = Number(m[1]);
  if (!Number.isFinite(exp) || exp <= now || exp > now + SESSION_TTL_MS) return false;
  const expected = await hmac(password, `v1|${m[1]}`);
  const given = new Uint8Array(m[2]!.match(/../g)!.map((h) => Number.parseInt(h, 16)));
  return equalBytes(given, expected);
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

function isHttps(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return proto ? proto === "https" : request.url.startsWith("https:");
}

export function sessionCookie(request: Request, value: string, maxAgeSeconds: number): string {
  return [
    `${SESSION_COOKIE}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSeconds}`,
    ...(isHttps(request) ? ["Secure"] : []),
  ].join("; ");
}

export function createAttemptLimiter(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; start: number }>();
  return {
    retryAfter(id: string, now = Date.now()): number {
      const h = hits.get(id);
      if (!h || now - h.start >= windowMs || h.count < max) return 0;
      return Math.ceil((windowMs - (now - h.start)) / 1000);
    },
    fail(id: string, now = Date.now()) {
      const h = hits.get(id);
      if (!h || now - h.start >= windowMs) {
        if (hits.size >= 10_000) hits.clear();
        hits.set(id, { count: 1, start: now });
      } else h.count += 1;
    },
    clear(id: string) {
      hits.delete(id);
    },
  };
}
