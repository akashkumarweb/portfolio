import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Cursor } from "@/components/site/Cursor";
import { ThemeToggle } from "@/components/site/ThemeToggle";

export type Case = {
  kicker: string;
  title: string;
  lede: string;
  facts: [string, string][];
  stats?: [string, string][];
  problem: string;
  role: string[];
  sketches: { caption: string; art: ReactNode }[];
  decisions: { h: string; p: string }[];
  outcome: string;
  live?: { href: string; label: string };
  next: {
    to: "/work/easytripai" | "/work/sponsorjobfinder" | "/work/sponsorlist" | "/work/amstores";
    label: string;
  };
};

export function CaseStudy({ c }: { c: Case }) {
  return (
    <div className="grain min-h-screen bg-background text-foreground">
      <Cursor />
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-background/80 px-5 py-4 font-mono text-xs uppercase tracking-wider backdrop-blur md:px-10">
        <Link to="/" className="hover:text-primary" data-cursor="back">
          ← Akash Kumar
        </Link>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-32 md:px-10">
        <p className="font-mono text-xs uppercase tracking-wider text-primary">{c.kicker}</p>
        <h1 className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-8xl">
          {c.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{c.lede}</p>

        <dl className="mt-12 grid grid-cols-2 gap-px border border-ink bg-ink md:grid-cols-4">
          {c.facts.map(([k, v]) => (
            <div key={k} className="bg-card p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {k}
              </dt>
              <dd className="mt-1 text-sm">{v}</dd>
            </div>
          ))}
        </dl>

        {c.stats && (
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {c.stats.map(([n, l]) => (
              <div key={l} className="border-t-2 border-primary pt-4">
                <p className="font-display text-6xl font-bold tracking-tight md:text-7xl">{n}</p>
                <p className="mt-2 text-sm text-muted-foreground">{l}</p>
              </div>
            ))}
          </div>
        )}

        <section className="mt-24 grid gap-10 md:grid-cols-12">
          <h2 className="font-display text-3xl font-bold tracking-tight md:col-span-4">
            The problem
          </h2>
          <p className="text-lg leading-relaxed md:col-span-8">{c.problem}</p>
          <h2 className="font-display text-3xl font-bold tracking-tight md:col-span-4">
            What I did
          </h2>
          <ul className="space-y-3 md:col-span-8">
            {c.role.map((r) => (
              <li key={r} className="flex gap-3 leading-relaxed">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                {r}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-24">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            From sketch to screen
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {c.sketches.map((s, i) => (
              <figure key={s.caption} className="border border-ink bg-card p-4">
                <div className="sketch aspect-[4/3] text-foreground">{s.art}</div>
                <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {String(i + 1).padStart(2, "0")} · {s.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-24">
          <h2 className="font-display text-3xl font-bold tracking-tight">
            Decisions worth talking about
          </h2>
          <div className="mt-8 grid gap-px border border-ink bg-ink md:grid-cols-2">
            {c.decisions.map((d) => (
              <div key={d.h} className="bg-card p-6">
                <h3 className="font-display text-xl font-bold">{d.h}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d.p}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-24 grid gap-6 md:grid-cols-12">
          <h2 className="font-display text-3xl font-bold tracking-tight md:col-span-4">Outcome</h2>
          <div className="md:col-span-8">
            <p className="text-lg leading-relaxed">{c.outcome}</p>
            <div className="mt-8 flex flex-wrap gap-3 font-mono text-xs uppercase tracking-wider">
              {c.live && (
                <a
                  href={c.live.href}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="open"
                  className="rounded-full bg-primary px-5 py-3 text-primary-foreground hover:opacity-90"
                >
                  {c.live.label}
                </a>
              )}
              <a
                href="mailto:contact@akashbuilds.com?subject=Frontend%20role"
                className="rounded-full border border-ink px-5 py-3 hover:bg-ink hover:text-primary-foreground"
              >
                Talk about this project
              </a>
            </div>
          </div>
        </section>

        <Link
          to={c.next.to}
          data-cursor="next"
          className="mt-24 block border-t border-ink pt-8 hover:text-primary"
        >
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Next case study
          </span>
          <span className="mt-2 block font-display text-4xl font-bold tracking-tight md:text-6xl">
            {c.next.label} →
          </span>
        </Link>
      </main>
    </div>
  );
}

/* Slightly wobbly paths so the wireframes look hand-drawn */
export const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
export const accent = { ...S, stroke: "var(--primary)", strokeWidth: 2.2 };
