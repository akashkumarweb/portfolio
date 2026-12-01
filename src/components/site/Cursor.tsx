import { useEffect, useRef, useState } from "react";

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setOn(true);
    document.documentElement.classList.add("has-cursor");
    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      setLabel(el?.dataset["cursor"] ?? "");
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!on) return null;
  return (
    <>
      <div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[100]">
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full border border-ink flex items-center justify-center font-mono text-[10px] uppercase tracking-widest transition-all duration-300 ${
            label ? "h-20 w-20 bg-primary text-primary-foreground border-primary" : "h-9 w-9"
          }`}
        >
          {label}
        </div>
      </div>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[101]">
        <div
          className={`h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ${label ? "opacity-0" : ""}`}
        />
      </div>
    </>
  );
}
