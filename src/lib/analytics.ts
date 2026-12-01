// GoatCounter page views plus a "cv-download" event for clicks on the CV PDF.
// A ?ref= tag goes out as the referrer and sticks for the rest of the tab, so a later
// CV view or download is credited to the same recruiter link.
// Nothing here may throw: if the script is blocked, the PDF link still works.

type Count = {
  path: string;
  title?: string;
  referrer?: string;
  event?: boolean;
};
type GoatCounter = {
  count?: (vars: Count) => void;
  no_onload?: boolean;
  allow_local?: boolean;
};

declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

const REF_KEY = "ab_ref"; // sessionStorage: the ?ref= tag this tab arrived with
const SCRIPT_SRC = "https://gc.zgo.at/count.js";
// VITE_GOATCOUNTER_CODE can override this
export const GOATCOUNTER_CODE = "akashbuilds";
export const DOWNLOAD_EVENT = "cv-download";

export function cleanRef(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9._-]{0,63}$/.test(s) ? s : null;
}

/** The ?ref= tag from the URL, or the one this tab arrived with earlier. */
export function currentRef(
  search = typeof location === "undefined" ? "" : location.search,
): string | null {
  const params = new URLSearchParams(search);
  const fromUrl = cleanRef(params.get("ref")) ?? cleanRef(params.get("utm_source"));
  try {
    if (fromUrl) {
      sessionStorage.setItem(REF_KEY, fromUrl);
      return fromUrl;
    }
    return cleanRef(sessionStorage.getItem(REF_KEY));
  } catch {
    return fromUrl;
  }
}

function allowed(): boolean {
  try {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    return nav.doNotTrack !== "1" && nav.globalPrivacyControl !== true;
  } catch {
    return true;
  }
}

let queue: Count[] = [];
let loading = false;

function send(vars: Count) {
  try {
    const gc = window.goatcounter;
    if (gc?.count) gc.count(vars);
    else if (queue.length < 20) queue.push(vars); // script still loading
  } catch {
    // never let analytics break the page
  }
}

export function loadGoatCounter(code: string | undefined) {
  if (loading || typeof document === "undefined" || !allowed()) return;
  const site = (code ?? "").trim().toLowerCase();
  if (!/^[a-z0-9-]{2,50}$/.test(site)) return; // not configured: analytics stay off
  loading = true;
  window.goatcounter = { ...window.goatcounter, no_onload: true };
  const s = document.createElement("script");
  s.async = true;
  s.src = SCRIPT_SRC;
  s.dataset["goatcounter"] = `https://${site}.goatcounter.com/count`;
  s.onload = () => {
    const pending = queue;
    queue = [];
    pending.forEach(send);
  };
  s.onerror = () => {
    queue = [];
  };
  document.head.appendChild(s);
}

function withRef(vars: Count): Count {
  const ref = currentRef();
  return ref ? { ...vars, referrer: ref } : vars;
}

export function trackPageview(path: string) {
  if (!allowed()) return;
  send(withRef({ path }));
}

export function trackDownload() {
  if (!allowed()) return;
  send(withRef({ path: DOWNLOAD_EVENT, title: "CV PDF downloaded", event: true }));
}

export function isCvPdfLink(el: Element | null): el is HTMLAnchorElement {
  if (!el || el.tagName !== "A") return false;
  const href = (el as HTMLAnchorElement).getAttribute("href") ?? "";
  return /(^|\/)akash-cv\.pdf(\?|#|$)/i.test(href);
}

export function resetAnalyticsForTests() {
  queue = [];
  loading = false;
}
