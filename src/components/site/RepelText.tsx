import { useEffect, useRef } from "react";

/* Letters lean away from the pointer, then settle back. */
export function RepelText({ text, className = "" }: { text: string; className?: string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-c]"));
    const onMove = (e: PointerEvent) => {
      for (const c of chars) {
        const r = c.getBoundingClientRect();
        const dx = r.left + r.width / 2 - e.clientX;
        const dy = r.top + r.height / 2 - e.clientY;
        const d = Math.hypot(dx, dy);
        const f = Math.max(0, 1 - d / 160);
        c.style.transform = `translate(${(dx / (d || 1)) * f * 22}px, ${(dy / (d || 1)) * f * 22}px) rotate(${f * (dx > 0 ? 8 : -8)}deg)`;
        c.style.color = f > 0.35 ? "var(--primary)" : "";
      }
    };
    addEventListener("pointermove", onMove);
    return () => removeEventListener("pointermove", onMove);
  }, []);
  return (
    <span ref={wrap} className={className} aria-label={text}>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          data-c
          aria-hidden
          className="inline-block transition-[transform,color] duration-300 ease-out"
        >
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}
