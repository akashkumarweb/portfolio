import { useRouterState } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { cn } from "@/lib/utils";

type MenuItem = { href: string; label: string; id?: string };
type MenuLink = { href: string; label: string };

type Props = {
  items: MenuItem[];
  active?: string;
  email: string;
  socials: MenuLink[];
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* Two bars that fold into an X. Pure CSS, so the overlay's copy can animate from the same pose. */
function Bars({ open }: { open: boolean }) {
  return (
    <span aria-hidden className="mm-bars" data-open={open}>
      <span />
      <span />
    </span>
  );
}

function londonTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

/**
 * Mobile navigation (below md). The header keeps a "Menu" pill; tapping it wipes a full-screen
 * index across the page from the pill's position. The overlay is a modal dialog with its own
 * copy of the top bar, so the close button sits exactly where the menu button was.
 */
export function MobileMenu({ items, active, email, socials }: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const href = useRouterState({ select: (s) => s.location.href });

  useEffect(() => setMounted(true), []);

  const openMenu = () => {
    const r = toggleRef.current?.getBoundingClientRect();
    const panel = panelRef.current;
    if (r && panel) {
      panel.style.setProperty("--mm-x", `${r.left + r.width / 2}px`);
      panel.style.setProperty("--mm-y", `${r.top + r.height / 2}px`);
    }
    setOpen(true);
  };

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) toggleRef.current?.focus({ preventScroll: true });
  }, []);

  /* Scroll lock. A layout effect so it is lifted before a link tap scrolls the page. */
  useIsoLayoutEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const prev = {
      o: html.style.overflow,
      b: document.body.style.overflow,
      p: document.body.style.paddingRight,
    };
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      html.style.overflow = prev.o;
      document.body.style.overflow = prev.b;
      document.body.style.paddingRight = prev.p;
    };
  }, [open]);

  /* Focus the close button on open, Escape to close, Tab cycles inside the dialog. */
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first || !last) return;
      const current = document.activeElement as HTMLElement | null;
      if (!current || !panelRef.current.contains(current)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  /* Close when the route changes, or when the viewport grows into the desktop nav. */
  useEffect(() => setOpen(false), [href]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* A small live London clock, only ticking while the menu is open. */
  useEffect(() => {
    if (!open) return;
    setTime(londonTime());
    const id = setInterval(() => setTime(londonTime()), 15000);
    return () => clearInterval(id);
  }, [open]);

  const go = (e: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (!to.startsWith("#")) {
      close(false);
      return;
    }
    e.preventDefault();
    close(false);
    const target = document.getElementById(to.slice(1));
    requestAnimationFrame(() => {
      if (to === "#top") window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      else
        target?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
      window.history.pushState(window.history.state, "", to);
      if (target && target.tabIndex < 0 && !target.hasAttribute("tabindex"))
        target.setAttribute("tabindex", "-1");
      target?.focus({ preventScroll: true });
    });
  };

  const overlay = (
    <div
      ref={panelRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      data-open={open}
      inert={!open}
      className="mm-panel fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-background text-foreground grain md:hidden"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 font-mono text-xs uppercase tracking-wider">
        <a
          href="#top"
          onClick={(e) => go(e, "#top")}
          className="-my-2.5 flex min-h-11 items-center font-semibold"
        >
          Akash Kumar
        </a>
        <button
          ref={closeRef}
          type="button"
          onClick={() => close()}
          aria-label="Close menu"
          className="mm-pill -my-2.5 flex h-11 items-center gap-3 rounded-full border border-ink bg-ink pl-4 pr-3.5 text-background"
        >
          <span>Close</span>
          <Bars open={open} />
        </button>
      </div>

      <div className="mm-meta flex items-center justify-between px-5 pb-3 pt-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        <span>Index / {String(items.length).padStart(2, "0")}</span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
          London {time}
        </span>
      </div>

      <nav aria-label="Mobile" className="flex-1 px-5">
        <ol className="border-t border-ink">
          {items.map((item, i) => {
            const isActive = !!item.id && item.id === active;
            return (
              <li
                key={item.href}
                className="mm-row border-b border-border"
                style={{ "--d": `${120 + i * 55}ms` } as CSSProperties}
              >
                <a
                  href={item.href}
                  onClick={(e) => go(e, item.href)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "group flex min-h-12 items-baseline gap-4 overflow-hidden py-2 transition-colors active:bg-ink active:text-background",
                    isActive && "text-primary",
                  )}
                >
                  <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground group-active:text-stone">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="block overflow-hidden">
                    <span className="mm-word block font-display text-[clamp(2.25rem,11vw,4rem)] font-extrabold leading-[1] tracking-[-0.04em]">
                      {item.label}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "ml-auto self-center font-mono text-xs uppercase tracking-wider",
                      isActive ? "flex items-center gap-2 text-primary" : "text-muted-foreground",
                    )}
                  >
                    {isActive ? (
                      <>
                        <span className="h-2 w-2 rounded-full bg-primary" /> Here
                      </>
                    ) : (
                      "→"
                    )}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mm-foot px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6">
        <div className="grid grid-cols-2 gap-2">
          <a
            href={`mailto:${email}?subject=Frontend%20role`}
            className="flex min-h-12 items-center justify-center rounded-full bg-primary px-4 text-center font-mono text-xs uppercase tracking-wider text-primary-foreground active:opacity-80"
          >
            Email me
          </a>
          <a
            href="/akash-cv.pdf"
            download="Akash-Kumar-CV-Frontend-Engineer.pdf"
            className="flex min-h-12 items-center justify-center rounded-full border border-ink px-4 text-center font-mono text-xs uppercase tracking-wider active:bg-ink active:text-background"
          >
            Download CV
          </a>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-2 font-mono text-xs uppercase tracking-wider">
          <ul className="flex flex-wrap">
            {socials.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-11 items-center pr-4 hover:text-primary"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <ThemeToggle className="min-h-11 px-3.5" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        onClick={openMenu}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-haspopup="dialog"
        aria-label="Open menu"
        className="mm-pill -my-2.5 flex h-11 items-center gap-3 rounded-full border border-ink bg-background/70 pl-4 pr-3.5 backdrop-blur md:hidden"
      >
        <span>Menu</span>
        <Bars open={false} />
      </button>
      {mounted && createPortal(overlay, document.body)}
    </>
  );
}
