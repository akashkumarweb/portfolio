import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Runs the lift-in, then drops the animation so the element's own hover
 * transforms (card tilt) are free again afterwards.
 */
function play(el: HTMLElement, delay: number) {
  el.style.animationDelay = `${Math.min(delay, 480)}ms`;
  el.setAttribute("data-reveal", "on");
  el.addEventListener(
    "animationend",
    () => {
      el.style.animationDelay = "";
      el.removeAttribute("data-reveal");
    },
    { once: true },
  );
}

/**
 * Hides every [data-reveal-item] that starts below the fold, then lifts each one
 * in as it scrolls into view, a few frames after the one before it.
 */
export function useRevealItems() {
  useEffect(() => {
    if (reduceMotion()) return;
    const waiting = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal-item]")).filter(
      (el) => el.getBoundingClientRect().top >= window.innerHeight * 0.92,
    );
    for (const el of waiting) el.setAttribute("data-reveal", "off");
    if (!waiting.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          const i = waiting.indexOf(el);
          if (i < 0) continue;
          waiting.splice(i, 1);
          play(el, i * 80);
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    for (const el of waiting) io.observe(el);
    return () => io.disconnect();
  }, []);
}

/** Same lift-in for a single block (section intros). */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    el.setAttribute("data-reveal", "off");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          play(el, delay);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={cn("reveal", className)}>
      {children}
    </div>
  );
}
