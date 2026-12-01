import { useEffect, useRef } from "react";

/**
 * Reading progress across the page plus a count of the sections passed.
 * Both are written straight to the DOM from one rAF-throttled scroll handler,
 * so nothing in React re-renders while you scroll.
 */
export function ScrollProgress({ sectionIds }: { sectionIds: string[] }) {
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const write = () => {
      raf = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (count.current) {
        const line = window.innerHeight * 0.45;
        let passed = 0;
        for (const id of sectionIds) {
          const node = document.getElementById(id);
          if (node && node.getBoundingClientRect().top <= line) passed++;
        }
        count.current.textContent = `${String(passed).padStart(2, "0")} / ${String(sectionIds.length).padStart(2, "0")}`;
      }
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };
    addEventListener("scroll", start, { passive: true });
    addEventListener("resize", start);
    start();
    return () => {
      removeEventListener("scroll", start);
      removeEventListener("resize", start);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sectionIds]);

  return (
    <div aria-hidden>
      <div className="fixed inset-x-0 top-0 z-[70] h-[2px] bg-border/60">
        <div
          ref={bar}
          className="h-full w-full origin-left bg-primary"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <span
        ref={count}
        className="pointer-events-none fixed bottom-5 right-5 hidden font-mono text-[10px] uppercase tracking-widest text-muted-foreground md:block"
      />
    </div>
  );
}
