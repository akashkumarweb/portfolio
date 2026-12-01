import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  DOWNLOAD_EVENT,
  cleanRef,
  currentRef,
  isCvPdfLink,
  loadGoatCounter,
  resetAnalyticsForTests,
  trackDownload,
  trackPageview,
} from "@/lib/analytics";

beforeEach(() => {
  resetAnalyticsForTests();
  sessionStorage.clear();
  delete window.goatcounter;
  document.head.querySelectorAll("script").forEach((s) => s.remove());
  window.history.replaceState(null, "", "/");
});

describe("tracked-link tags", () => {
  it("cleans and validates ref tags", () => {
    expect(cleanRef(" Acme_HR.2026 ")).toBe("acme_hr.2026");
    expect(cleanRef("<script>")).toBeNull();
    expect(cleanRef("a".repeat(65))).toBeNull();
  });

  it("remembers the tag for the rest of the tab", () => {
    expect(currentRef("?ref=Acme-Recruiter")).toBe("acme-recruiter");
    expect(currentRef("")).toBe("acme-recruiter");
    expect(currentRef("?ref=globex")).toBe("globex");
  });
});

describe("GoatCounter calls", () => {
  it("does nothing without a site code", () => {
    loadGoatCounter(undefined);
    loadGoatCounter("bad code!");
    expect(document.head.querySelector("script")).toBeNull();
  });

  it("loads the script once with the site's count URL and no auto page view", () => {
    loadGoatCounter("akashbuilds");
    loadGoatCounter("akashbuilds");
    const scripts = document.head.querySelectorAll("script");
    expect(scripts).toHaveLength(1);
    expect(scripts[0]!.getAttribute("src")).toBe("https://gc.zgo.at/count.js");
    expect(scripts[0]!.dataset["goatcounter"]).toBe("https://akashbuilds.goatcounter.com/count");
    expect(window.goatcounter?.no_onload).toBe(true);
  });

  it("queues calls until the script loads, then sends them", () => {
    loadGoatCounter("akashbuilds");
    trackPageview("/cv");
    const count = vi.fn();
    window.goatcounter = { ...window.goatcounter, count };
    document.head.querySelector("script")!.dispatchEvent(new Event("load"));
    expect(count).toHaveBeenCalledWith({ path: "/cv" });
  });

  it("sends the ref tag as the referrer for views and downloads", () => {
    const count = vi.fn();
    window.goatcounter = { count };
    window.history.replaceState(null, "", "/cv?ref=acme-recruiter");
    trackPageview("/cv");
    trackDownload();
    expect(count).toHaveBeenNthCalledWith(1, {
      path: "/cv",
      referrer: "acme-recruiter",
    });
    expect(count).toHaveBeenNthCalledWith(2, {
      path: DOWNLOAD_EVENT,
      title: "CV PDF downloaded",
      event: true,
      referrer: "acme-recruiter",
    });
  });

  it("never throws when GoatCounter itself throws", () => {
    window.goatcounter = {
      count: () => {
        throw new Error("blocked");
      },
    };
    expect(() => trackDownload()).not.toThrow();
  });

  it("respects Do Not Track", () => {
    const count = vi.fn();
    window.goatcounter = { count };
    Object.defineProperty(navigator, "doNotTrack", {
      value: "1",
      configurable: true,
    });
    trackPageview("/cv");
    expect(count).not.toHaveBeenCalled();
    Object.defineProperty(navigator, "doNotTrack", {
      value: null,
      configurable: true,
    });
  });
});

describe("isCvPdfLink", () => {
  it("matches links to the CV PDF only", () => {
    const a = (href: string) => Object.assign(document.createElement("a"), { href });
    expect(isCvPdfLink(a("/akash-cv.pdf"))).toBe(true);
    expect(isCvPdfLink(a("https://akashbuilds.com/akash-cv.pdf?x=1"))).toBe(true);
    expect(isCvPdfLink(a("/cv"))).toBe(false);
  });
});
