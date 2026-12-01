import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

import {
  GOATCOUNTER_CODE,
  isCvPdfLink,
  loadGoatCounter,
  trackDownload,
  trackPageview,
} from "@/lib/analytics";

export function Analytics() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    // Loaded here with no_onload rather than as a static snippet, so client-side
    // navigations are counted and /manager can be skipped.
    loadGoatCounter(
      (import.meta.env["VITE_GOATCOUNTER_CODE"] as string | undefined) || GOATCOUNTER_CODE,
    );
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/manager")) return;
    trackPageview(pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return; // middle click only
      const link = (e.target as Element | null)?.closest?.("a") ?? null;
      if (isCvPdfLink(link)) trackDownload();
    };
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("auxclick", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("auxclick", onClick, { capture: true });
    };
  }, []);

  return null;
}
