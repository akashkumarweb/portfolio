import { beforeEach, describe, expect, it, vi } from "vitest";

import { SESSION_TTL_MS, createSession, passwordMatches, verifySession } from "@/lib/manager/auth";
import {
  handleLogin,
  handleLogout,
  handleStats,
  resetManagerForTests,
} from "@/lib/manager/handlers";

const PW = "correct horse battery staple";
const ENV = {
  MANAGER_PASSWORD: PW,
  VITE_GOATCOUNTER_CODE: "akashbuilds",
  GOATCOUNTER_API_TOKEN: "tok",
};
const NOW = Date.UTC(2026, 11, 1, 12);

function login(password: unknown, opts: { ip?: string; origin?: string | null } = {}) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    host: "akashbuilds.com",
    "x-forwarded-for": opts.ip ?? "1.1.1.1",
    "x-forwarded-proto": "https",
  };
  if (opts.origin !== null) headers["origin"] = opts.origin ?? "https://akashbuilds.com";
  return new Request("https://akashbuilds.com/api/manager/login", {
    method: "POST",
    headers,
    body: JSON.stringify({ password }),
  });
}

const statsReq = (cookie?: string, days = "30") =>
  new Request(`https://akashbuilds.com/api/manager/stats?days=${days}`, {
    headers: cookie ? { cookie } : {},
  });

const cookieFrom = (res: Response) => res.headers.get("set-cookie")!.split(";")[0]!;

function goatFetch() {
  const calls: string[] = [];
  const f = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push(url.pathname);
    expect((init?.headers as Record<string, string>)["authorization"]).toBe("Bearer tok");
    const body = (() => {
      switch (url.pathname) {
        case "/api/v0/stats/hits":
          return {
            hits: [
              { path_id: 1, path: "/", event: false, count: 40, stats: [] },
              {
                path_id: 2,
                path: "/cv",
                event: false,
                count: 12,
                stats: [{ day: "2026-12-01", daily: 5 }],
              },
              {
                path_id: 3,
                path: "cv-download",
                event: true,
                count: 4,
                stats: [{ day: "2026-12-01", daily: 2 }],
              },
            ],
          };
        case "/api/v0/stats/total":
          return { total: 55 };
        case "/api/v0/stats/toprefs":
          return {
            stats: [
              { name: "LinkedIn", count: 9, ref_scheme: "g" },
              { name: "", count: 30, ref_scheme: "o" },
            ],
          };
        case "/api/v0/stats/hits/2":
          return {
            refs: [
              { name: "acme-recruiter", count: 3, ref_scheme: "c" },
              { name: "LinkedIn", count: 5, ref_scheme: "g" },
              { name: "", count: 4, ref_scheme: "o" },
            ],
          };
        case "/api/v0/stats/hits/3":
          return {
            refs: [{ name: "acme-recruiter", count: 2, ref_scheme: "o" }],
          };
      }
      return {};
    })();
    return new Response(JSON.stringify(body), { status: 200 });
  });
  return { f, calls };
}

beforeEach(() => resetManagerForTests());

describe("session tokens", () => {
  it("verifies its own tokens and rejects tampered, expired or foreign ones", async () => {
    const t = await createSession(PW, NOW);
    expect(await verifySession(t, PW, NOW + 1000)).toBe(true);
    expect(await verifySession(t, "another password!", NOW)).toBe(false);
    expect(await verifySession(t.slice(0, -1) + (t.endsWith("0") ? "1" : "0"), PW, NOW)).toBe(
      false,
    );
    expect(await verifySession(t, PW, NOW + SESSION_TTL_MS + 1)).toBe(false);
    expect(await verifySession(`${NOW + 1000}.${"0".repeat(64)}`, PW, NOW)).toBe(false);
    expect(await verifySession("garbage", PW, NOW)).toBe(false);
  });

  it("compares passwords", async () => {
    expect(await passwordMatches(PW, PW)).toBe(true);
    expect(await passwordMatches(PW + " ", PW)).toBe(false);
  });
});

describe("login", () => {
  it("stays locked when MANAGER_PASSWORD is missing or too short", async () => {
    expect((await handleLogin(login("x"), { env: {} })).status).toBe(503);
    expect(
      (
        await handleLogin(login("short"), {
          env: { MANAGER_PASSWORD: "short" },
        })
      ).status,
    ).toBe(503);
  });

  it("rejects a wrong password and sets an httpOnly, strict, secure cookie for the right one", async () => {
    expect((await handleLogin(login("nope"), { env: ENV, now: NOW })).status).toBe(401);
    const ok = await handleLogin(login(PW), { env: ENV, now: NOW });
    expect(ok.status).toBe(200);
    const cookie = ok.headers.get("set-cookie")!;
    expect(cookie).toMatch(
      /^mgr_session=\d+\.[0-9a-f]{64}; Path=\/; HttpOnly; SameSite=Strict; Max-Age=604800; Secure$/,
    );
    expect(cookie).not.toContain(PW);
  });

  it("refuses posts from other sites", async () => {
    expect(
      (
        await handleLogin(login(PW, { origin: "https://evil.example" }), {
          env: ENV,
        })
      ).status,
    ).toBe(400);
    expect((await handleLogin(login(PW, { origin: null }), { env: ENV })).status).toBe(400);
  });

  it("locks an IP out after 5 wrong passwords, even for the right one", async () => {
    for (let i = 0; i < 5; i++)
      await handleLogin(login("nope", { ip: "9.9.9.9" }), {
        env: ENV,
        now: NOW,
      });
    const res = await handleLogin(login(PW, { ip: "9.9.9.9" }), {
      env: ENV,
      now: NOW,
    });
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBeTruthy();
    expect(
      (
        await handleLogin(login(PW, { ip: "9.9.9.9" }), {
          env: ENV,
          now: NOW + 16 * 60_000,
        })
      ).status,
    ).toBe(200);
  });

  it("logout clears the cookie", () => {
    const res = handleLogout(login(""));
    expect(res.headers.get("set-cookie")).toContain("mgr_session=;");
    expect(res.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});

describe("stats", () => {
  it("needs a valid session", async () => {
    expect((await handleStats(statsReq(), { env: ENV, now: NOW })).status).toBe(401);
    expect(
      (
        await handleStats(statsReq("mgr_session=123.abc"), {
          env: ENV,
          now: NOW,
        })
      ).status,
    ).toBe(401);
  });

  it("asks for GoatCounter settings when they're missing", async () => {
    const cookie = cookieFrom(await handleLogin(login(PW), { env: ENV, now: NOW }));
    const res = await handleStats(statsReq(cookie), {
      env: { MANAGER_PASSWORD: PW },
      now: NOW,
    });
    expect(res.status).toBe(503);
    expect(((await res.json()) as { code: string }).code).toBe("no_goatcounter");
  });

  it("builds CV views, downloads, recruiter links and referrers from GoatCounter", async () => {
    const cookie = cookieFrom(await handleLogin(login(PW), { env: ENV, now: NOW }));
    const { f } = goatFetch();
    const res = await handleStats(statsReq(cookie, "7"), {
      env: ENV,
      now: NOW,
      fetch: f,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-robots-tag")).toContain("noindex");
    const s = (await res.json()) as Record<string, unknown> & {
      daily: { day: string; views: number; downloads: number }[];
    };
    expect(s).toMatchObject({
      days: 7,
      cvViews: 12,
      cvDownloads: 4,
      siteVisitors: 55,
      links: [{ name: "acme-recruiter", views: 3, downloads: 2 }],
      referrers: [{ name: "LinkedIn", views: 5, downloads: 0 }],
      siteReferrers: [{ name: "LinkedIn", visitors: 9 }],
      dashboardUrl: "https://akashbuilds.goatcounter.com",
    });
    expect(s.daily).toHaveLength(7);
    expect(s.daily.at(-1)).toEqual({
      day: "2026-12-01",
      views: 5,
      downloads: 2,
    });
  });

  it("caches GoatCounter answers for a minute", async () => {
    const cookie = cookieFrom(await handleLogin(login(PW), { env: ENV, now: NOW }));
    const { f } = goatFetch();
    await handleStats(statsReq(cookie), { env: ENV, now: NOW, fetch: f });
    const n = f.mock.calls.length;
    await handleStats(statsReq(cookie), {
      env: ENV,
      now: NOW + 30_000,
      fetch: f,
    });
    expect(f.mock.calls.length).toBe(n);
  });

  it("explains a rejected API token", async () => {
    const cookie = cookieFrom(await handleLogin(login(PW), { env: ENV, now: NOW }));
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await handleStats(statsReq(cookie), {
      env: ENV,
      now: NOW,
      fetch: async () => new Response("", { status: 403 }),
    });
    expect(res.status).toBe(502);
    expect(((await res.json()) as { error: string }).error).toContain("GOATCOUNTER_API_TOKEN");
    err.mockRestore();
  });
});
