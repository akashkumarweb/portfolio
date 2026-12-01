import { useEffect, useState } from "react";

const clamp = (n: number) => (n < -1 ? -1 : n > 1 ? 1 : n);

/**
 * Publishes scroll state as custom properties on <html> so CSS and the 3D scene can
 * react without React re-rendering on every wheel event:
 *   --scroll      page progress, 0..1
 *   --hero        progress through the first viewport, 0..1
 *   --scroll-vel  smoothed scroll velocity, -1..1 (negative when scrolling up)
 * The rAF loop idles out once the page settles, so nothing runs at rest.
 */
export function useScrollVars() {
  useEffect(() => {
    const el = document.documentElement;
    let raf = 0;
    let last = window.scrollY;
    let vel = 0;
    let idle = 0;

    const write = () => {
      const y = window.scrollY;
      const max = el.scrollHeight - window.innerHeight;
      const progress = max > 0 ? clamp(y / max) : 0;
      const hero = clamp(y / Math.max(1, window.innerHeight));
      vel = vel * 0.8 + (y - last) * 0.2;
      last = y;
      el.style.setProperty("--scroll", progress.toFixed(4));
      el.style.setProperty("--hero", hero.toFixed(4));
      el.style.setProperty("--scroll-vel", clamp(vel / 40).toFixed(3));
      if (Math.abs(vel) < 0.05) {
        if (++idle > 6) {
          el.style.setProperty("--scroll-vel", "0");
          raf = 0;
          return;
        }
      } else {
        idle = 0;
      }
      raf = requestAnimationFrame(write);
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
  }, []);
}

/**
 * Which section owns the line 45% down the viewport, so the nav can light up the
 * part of the page the recruiter is reading.
 */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-45% 0px -54% 0px", threshold: 0 },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids]);
  return active;
}
