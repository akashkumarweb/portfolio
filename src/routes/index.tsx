import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Cursor } from "@/components/site/Cursor";
import { RepelText } from "@/components/site/RepelText";
import { TiltCard } from "@/components/site/TiltCard";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { AskChat } from "@/components/site/AskChat";
import { MobileMenu } from "@/components/site/MobileMenu";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { Reveal, useRevealItems } from "@/components/site/Reveal";
import { useActiveSection, useScrollVars } from "@/hooks/use-scroll";
import { cn } from "@/lib/utils";
import { ArrowRight, ExternalLink } from "lucide-react";

const CubeField = lazy(() => import("@/components/site/CubeField"));
const Keycap = lazy(() => import("@/components/site/Keycap"));

const RECRUITER_FACTS: [string, string][] = [
  ["Role I'm after", "Frontend engineer, mid to senior. React, TypeScript, Next.js."],
  ["Location", "London. Open to on-site, hybrid or remote anywhere in the UK."],
  ["Experience", "6+ years in production frontend, 2+ in UK ecommerce at Netrix."],
  ["Notice period", "1 month."],
  ["Contract type", "Full-time, permanent."],
  ["Interviews", "Happy to do live coding or a take-home."],
  ["Strongest at", "UI architecture, design systems, accessibility (WCAG 2.1 AA)."],
  ["Education", "MSc Advanced Computer Science, University of Hertfordshire."],
];

const HERO_FACTS: [string, string][] = [
  ["Based", "London, UK"],
  ["Work", "On-site, hybrid, remote"],
  ["Notice", "1 month"],
  ["Contract", "Full-time"],
];

const TEAM_POINTS: [string, string][] = [
  [
    "Designs ship as designed",
    "I work straight from Figma with designers, so fewer review rounds and no pixel ping-pong.",
  ],
  [
    "Components your team reuses",
    "Typed, documented in Storybook and accessible by default. New pages take days, not weeks.",
  ],
  [
    "Clear PRs, no surprises",
    "Small pull requests, tests where they matter, and written notes on trade-offs so reviews stay quick.",
  ],
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Akash Kumar | Frontend Developer in London | React, TypeScript, Design Systems" },
      {
        name: "description",
        content:
          "Six years building production interfaces in React, TypeScript, HTML and CSS. Design systems, Figma to code, accessible component libraries. Open to frontend engineer roles anywhere in the UK.",
      },
      { property: "og:title", content: "Akash Kumar | Frontend Developer in London" },
      {
        property: "og:description",
        content:
          "React, TypeScript, HTML and CSS. Design systems and accessible component libraries. Open to frontend roles anywhere in the UK.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://akashbuilds.com" },
      { property: "og:image", content: "https://akashbuilds.com/images/hero-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://akashbuilds.com/images/hero-image.png" },
    ],
  }),
  component: Index,
});

const EMAIL = "contact@akashbuilds.com";
const LINKEDIN = "https://www.linkedin.com/in/akashbuilds/";
const GITHUB = "https://github.com/akashkumarweb/";
const FIGMA = "https://www.figma.com/@akashbuilds";
const CASES = "https://akashbuilds.com/case-studies";

/* Module scope keeps the array referentially stable for the scroll-spy hook. */
const SECTIONS = ["recruiters", "ask", "work", "stack", "about", "contact"];
const NAV = [
  { id: "recruiters", label: "Recruiters", hide: "hidden md:inline" },
  { id: "ask", label: "Ask AI", hide: "hidden md:inline" },
  { id: "work", label: "Work", hide: "" },
  { id: "stack", label: "Stack", hide: "hidden sm:inline" },
  { id: "about", label: "About", hide: "hidden sm:inline" },
  { id: "contact", label: "Contact", hide: "" },
];

const MOBILE_MENU = [
  ...NAV.slice(0, 5).map((n) => ({ id: n.id, href: `#${n.id}`, label: n.label })),
  { href: "/cv", label: "CV" },
  { id: "contact", href: "#contact", label: "Contact" },
];
const SOCIALS = [
  { href: GITHUB, label: "GitHub" },
  { href: LINKEDIN, label: "LinkedIn" },
  { href: FIGMA, label: "Figma" },
];

const WORK = [
  {
    n: "01",
    title: "ASTP4KT Design System",
    kind: "React, Figma Variables, Storybook",
    note: "40+ accessible React components, documented in Storybook and driven by design tokens. The same organisation's site redesign moved traffic from 9K to 12K in a month, with membership conversions up 8%.",
    href: "https://akashbuilds.com/case-studies/astp-website-redesign",
    span: "md:col-span-7 md:row-span-2",
    tall: true,
  },
  {
    n: "02",
    title: "EasyTripAI",
    kind: "Next.js, Radix UI, Tailwind",
    note: "AI travel planner for a UK startup. Planning time fell from 15 minutes to 30 seconds, engagement rose 50%, retention 30%.",
    href: "/work/easytripai",
    span: "md:col-span-5",
  },
  {
    n: "03",
    title: "CryptoAnalysis",
    kind: "React, TypeScript, Chart.js, Firebase",
    note: "Real-time tracker with watchlists and interactive charts. 95+ Lighthouse scores, 1000+ coins tracked, 25k+ watchlists.",
    href: "https://akashbuilds.com/case-studies/crypto-analysis",
    span: "md:col-span-5",
  },
  {
    n: "04",
    title: "FinTech dashboard chatbot",
    kind: "React, TypeScript, WebSockets",
    note: "Streaming chat interface for a UK fintech dashboard, built on strict typography and spacing tokens.",
    href: CASES,
    span: "md:col-span-12",
  },
];

const SIDE = [
  {
    label: "Open source, in development",
    title: "Helix UI",
    note: "React and TypeScript component library exploring design tokens and accessibility.",
    href: "https://github.com/akashkumarweb/helix-ui",
    cta: "View on GitHub",
  },
  {
    label: "Side project",
    title: "Sponsor Job Finder",
    note: "Live UK job search that checks every employer against the Home Office sponsor register.",
    href: "/work/sponsorjobfinder",
    cta: "Read case study",
  },
  {
    label: "Own product, live",
    title: "UK Sponsor List",
    note: "Searchable register of 127,221 licensed UK sponsors, updated daily from GOV.UK.",
    href: "/work/sponsorlist",
    cta: "Read case study",
  },
  {
    label: "UK ecommerce",
    title: "AM Stores",
    note: "Premium store for pure copper water bottles, built around trust and a simple ritual.",
    href: "/work/amstores",
    cta: "Read case study",
  },
];

const STACK = [
  "React",
  "TypeScript",
  "JavaScript",
  "HTML5",
  "CSS3",
  "SASS",
  "Tailwind CSS",
  "Figma",
  "Storybook",
  "Style Dictionary",
  "Git",
  "npm",
  "GitHub Actions",
  "WCAG 2.1 AA",
  "Three.js",
];

/* LinkedIn articles. Titles come from the article URLs; topics are labels only. */
const ARTICLES = [
  {
    title: "Why your website freezes",
    topic: "Performance",
    href: "https://www.linkedin.com/pulse/why-your-website-freezes-akash-kumar-lzoxe/",
  },
  {
    title: "The 10-minute keyboard test that finds real accessibility bugs",
    topic: "Accessibility",
    href: "https://www.linkedin.com/pulse/10-minute-keyboard-test-finds-real-accessibility-bugs-akash-kumar-b1ire/",
  },
  {
    title: "How can you create an interactive 3D globe with real-time data?",
    topic: "3D and data",
    href: "https://www.linkedin.com/pulse/how-can-you-create-interactive-3d-globe-real-time-data-akash-kumar-4dooe/",
  },
];

const QUOTES = [
  {
    text: "He is quick at understanding work requirements and easily converts design into structured code. He has excelled in HTML, CSS, WordPress and Salesforce Design.",
    who: "Apurva Choudhary",
    role: "Lead Product Designer",
    span: "md:col-span-12",
    featured: true,
  },
  {
    text: "His technical skills helped us launch ahead of schedule. Highly recommended.",
    who: "Vince Stevenson",
    role: "Director, Edutech",
    span: "md:col-span-6",
  },
  {
    text: "Akash joined the product team at Screen Magic and very quickly became a key member. His commitment to timelines along with the quality of deliverables was impeccable.",
    who: "Kunal Rajan",
    role: "Startup Founder and HR",
    span: "md:col-span-6",
  },
];

function Motion3D({ children }: { children: ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency ?? 8) < 4;
    if (reduce || weak) return;
    const id = setTimeout(() => setOk(true), 300);
    return () => clearTimeout(id);
  }, []);
  return ok ? <>{children}</> : null;
}

function Index() {
  const [copied, setCopied] = useState(false);
  const active = useActiveSection(SECTIONS);
  useScrollVars();
  useRevealItems();
  const copy = () => {
    navigator.clipboard?.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="relative overflow-x-hidden">
      <ScrollProgress sectionIds={SECTIONS} />
      <ClientOnly>
        <Cursor />
      </ClientOnly>

      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 font-mono text-xs uppercase tracking-wider md:px-10">
        <a href="#top" className="font-semibold">
          Akash Kumar
        </a>
        <nav className="hidden items-center gap-5 md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={cn(
                "relative hover:text-primary",
                n.hide,
                active === n.id && "text-primary",
              )}
            >
              {n.label}
              <span
                className={cn(
                  "absolute -bottom-1 left-0 h-px w-full origin-left bg-primary transition-transform duration-300",
                  active === n.id ? "scale-x-100" : "scale-x-0",
                )}
              />
            </a>
          ))}
          <a
            href="/cv"
            className="rounded-full border border-ink px-3 py-1 hover:bg-ink hover:text-background"
          >
            CV
          </a>
          <ClientOnly fallback={<span className="w-16" />}>
            <ThemeToggle />
          </ClientOnly>
        </nav>
        <MobileMenu items={MOBILE_MENU} active={active} email={EMAIL} socials={SOCIALS} />
      </header>

      <section id="top" className="relative min-h-[100svh] grain">
        <div className="hero-scene absolute inset-x-0 top-0 h-[58%] md:inset-0 md:h-auto md:left-[28%]">
          <ClientOnly>
            <Motion3D>
              <Suspense fallback={null}>
                <CubeField />
              </Suspense>
            </Motion3D>
          </ClientOnly>
        </div>
        <div className="hero-copy pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-end px-5 pb-10 pt-28 md:px-10 md:pb-14">
          <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs uppercase tracking-wider">
            <span className="flex items-center gap-2 rounded-full border border-signal/40 px-2.5 py-1 text-signal">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-signal opacity-60" />
                <span className="h-2 w-2 rounded-full bg-signal" />
              </span>
              Open to frontend roles in the UK
            </span>
            <span>Frontend engineer · 6+ yrs</span>
            <span className="text-muted-foreground">London, UK</span>
            <span className="text-muted-foreground">On-site, hybrid or remote across the UK</span>
          </p>
          <h1 className="pointer-events-auto font-display text-[19vw] font-extrabold leading-[0.82] tracking-[-0.05em] md:text-[12vw]">
            <span className="block overflow-hidden">
              <span className="block animate-rise">
                <RepelText text="Akash" />
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="block animate-rise [animation-delay:120ms]">
                <RepelText text="Kumar." />
              </span>
            </span>
          </h1>
          <div className="mt-8 max-w-xl">
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              React and TypeScript products, shipped end to end. I own the frontend of
              customer-facing ecommerce products at Netrix in React, TypeScript and Next.js. UI
              architecture, accessibility and design system work: Helix UI, an open-source component
              library. The blocks behind this text follow your cursor.
            </p>
          </div>
          <aside
            className="pointer-events-auto mt-10 w-full overflow-hidden rounded border border-ink bg-card sm:max-w-sm lg:absolute lg:bottom-14 lg:right-10 lg:mt-0 lg:w-[340px]"
            aria-label="Quick facts"
          >
            <div className="bg-primary p-6 text-primary-foreground">
              <p className="font-display text-6xl font-extrabold leading-none tracking-tight">6+</p>
              <p className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight">
                years in production frontend
              </p>
              <a
                href="#work"
                data-cursor="view"
                className="mt-5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider underline underline-offset-4 hover:opacity-80"
              >
                See the work <span aria-hidden>→</span>
              </a>
            </div>
            <dl className="grid grid-cols-2 gap-px bg-border">
              {HERO_FACTS.map(([k, v]) => (
                <div key={k} className="bg-card px-5 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {k}
                  </dt>
                  <dd className="mt-1 text-sm leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-2 border-t border-border p-4">
              <a
                href="mailto:contact@akashbuilds.com?subject=Frontend%20role"
                className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center font-mono text-xs uppercase tracking-wider text-primary-foreground hover:opacity-90"
              >
                Email me
              </a>
              <a
                href="/cv"
                className="flex-1 rounded-full border border-ink px-4 py-2.5 text-center font-mono text-xs uppercase tracking-wider hover:bg-ink hover:text-primary-foreground"
              >
                View CV
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section id="recruiters" className="border-y border-ink bg-card px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4" data-reveal-item>
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              For recruiters and hiring managers
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight md:text-6xl">
              The answers you need, up front
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">
              So you can shortlist in a minute and skip the screening email.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="mailto:contact@akashbuilds.com?subject=Frontend%20role"
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-mono text-xs uppercase tracking-wider text-primary-foreground hover:opacity-90"
              >
                Email me
              </a>
              <a
                href="/cv"
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-ink px-5 py-3 font-mono text-xs uppercase tracking-wider hover:bg-ink hover:text-primary-foreground"
              >
                View CV
              </a>
              <a
                href="/akash-cv.pdf"
                download="Akash-Kumar-CV-Frontend-Engineer.pdf"
                className="pointer-events-auto inline-flex items-center gap-2 px-2 py-3 font-mono text-xs uppercase tracking-wider underline underline-offset-4 hover:text-primary"
              >
                Download PDF
              </a>
            </div>
          </div>
          <dl className="grid gap-px overflow-hidden rounded border border-border bg-border sm:grid-cols-2 md:col-span-8">
            {RECRUITER_FACTS.map(([k, v]) => (
              <div key={k} className="bg-background p-5" data-reveal-item>
                <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {k}
                </dt>
                <dd className="mt-2 leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Reveal className="mt-20">
          <h3 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            How I make your team's week lighter
          </h3>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {TEAM_POINTS.map(([t, d], i) => (
              <li key={t} className="border-t border-ink pt-4">
                <span className="font-mono text-xs text-primary">0{i + 1}</span>
                <p className="mt-2 text-lg font-semibold">{t}</p>
                <p className="mt-2 text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section id="ask" className="px-5 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4" data-reveal-item>
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              Ask about my work
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight md:text-6xl">
              Questions? Ask the site
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">
              An AI assistant that has read my case studies and portfolio. Ask it about projects,
              stack, results or availability, and get a straight answer in seconds. Nothing you type
              is stored.
            </p>
          </div>
          <div className="md:col-span-8">
            <ClientOnly fallback={<div className="h-[560px] rounded border border-ink bg-card" />}>
              <AskChat />
            </ClientOnly>
          </div>
        </div>
      </section>

      <section id="work" className="px-5 py-24 md:px-10 md:py-32">
        <div className="mb-12 grid gap-4 md:grid-cols-12">
          <h2
            className="font-display text-5xl font-bold tracking-tight md:col-span-5 md:text-7xl"
            data-reveal-item
          >
            Selected work
          </h2>
          <p
            className="max-w-sm text-muted-foreground md:col-span-4 md:col-start-9 md:self-end"
            data-reveal-item
          >
            Component architectures, token-driven theming and React engineering.{" "}
            <a href={CASES} className="underline underline-offset-4 hover:text-primary">
              All case studies
            </a>
          </p>
        </div>
        <div className="grid gap-3 md:auto-rows-[260px] md:grid-cols-12">
          {WORK.map((w) => (
            <TiltCard key={w.n} className={w.span} revealItem>
              <a
                href={w.href}
                {...(w.href.startsWith("/") ? {} : { target: "_blank", rel: "noreferrer" })}
                data-cursor="view"
                className="group relative flex h-full min-h-[220px] flex-col justify-between overflow-hidden border border-ink bg-card p-6 transition-colors hover:bg-ink hover:text-primary-foreground"
              >
                <div className="flex justify-between font-mono text-xs uppercase tracking-wider">
                  <span>{w.n}</span>
                  <span className="text-muted-foreground group-hover:text-stone">{w.kind}</span>
                </div>
                <div>
                  <h3
                    className={`font-display font-bold tracking-tight ${w.tall ? "text-5xl md:text-7xl" : "text-3xl md:text-4xl"}`}
                  >
                    {w.title}
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground group-hover:text-stone">
                    {w.note}
                  </p>
                </div>
                <span className="absolute right-6 top-1/2 h-3 w-3 -translate-y-1/2 scale-0 rounded-full bg-primary transition-transform group-hover:scale-100" />
              </a>
            </TiltCard>
          ))}
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {SIDE.map((s) => (
            <a
              key={s.title}
              href={s.href}
              {...(s.href.startsWith("/") ? {} : { target: "_blank", rel: "noreferrer" })}
              data-cursor="open"
              data-reveal-item
              className="group flex items-baseline justify-between gap-6 border border-ink bg-card px-6 py-5 transition-colors hover:bg-ink hover:text-primary-foreground"
            >
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground group-hover:text-stone">
                  {s.label}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">{s.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground group-hover:text-stone">
                  {s.note}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs uppercase tracking-wider underline underline-offset-4">
                {s.cta}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section
        id="stack"
        className="grid gap-10 border-y border-ink px-5 py-24 md:grid-cols-12 md:px-10"
      >
        <div className="md:col-span-5">
          <h2 className="font-display text-5xl font-bold tracking-tight md:text-6xl">
            What I type with
          </h2>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
            {STACK.map((s, i) => (
              <li
                key={s}
                className="shear hover:text-primary"
                style={{ "--i": i } as CSSProperties}
              >
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Figma to code is the specialism: pixel-accurate, responsive, accessible. The keys on the
            right tilt with your mouse.
          </p>
        </div>
        <div className="h-[300px] md:col-span-7 md:h-[420px]" data-cursor="tilt">
          <ClientOnly>
            <Motion3D>
              <Suspense fallback={null}>
                <Keycap />
              </Suspense>
            </Motion3D>
          </ClientOnly>
        </div>
      </section>

      <section id="about" className="px-5 py-24 md:px-10 md:py-32">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5" data-reveal-item>
            <h2 className="font-display font-bold tracking-tight">
              <span
                className="block text-[9rem] font-extrabold leading-[0.8] tracking-[-0.06em] text-primary md:text-[13rem]"
                aria-hidden
              >
                6+
              </span>
              <span className="mt-6 block text-4xl md:text-5xl">
                <span className="sr-only">6+ </span>Years building interfaces people use
              </span>
            </h2>
            <p className="mt-6 max-w-sm text-muted-foreground">
              Ecommerce frontends at Netrix Ltd, and before that the React dashboards SMS-Magic
              customers used to send SMS campaigns, manage contacts and track results.
            </p>
          </div>
          <dl className="md:col-span-7 md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-8">
            <div className="border-t border-ink pt-4" data-reveal-item>
              <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Specialism
              </dt>
              <dd className="mt-2 text-lg leading-snug">
                Figma to code, design tokens, component libraries documented in Storybook.
              </dd>
            </div>
            <div className="mt-8 border-t border-ink pt-4 md:mt-0" data-reveal-item>
              <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Quality
              </dt>
              <dd className="mt-2 text-lg leading-snug">
                WCAG 2.1 AA, cross-browser, responsive by default.
              </dd>
            </div>
            <div className="mt-8 border-t border-ink pt-4 md:mt-0" data-reveal-item>
              <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Delivery
              </dt>
              <dd className="mt-2 text-lg leading-snug">
                Git, npm, GitHub Actions, Jira, Agile teams.
              </dd>
            </div>
            <div className="mt-8 border-t border-ink pt-4 md:mt-0" data-reveal-item>
              <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Education
              </dt>
              <dd className="mt-2 text-lg leading-snug">
                MSc Advanced Computer Science, University of Hertfordshire. BEng Electrical and
                Electronics, Savitribai Phule Pune University.
              </dd>
            </div>
          </dl>
        </div>
        <ol className="mt-20 border-t border-ink">
          {[
            [
              "Oct 2023 – now",
              "Frontend engineer",
              "Netrix Ltd · Borehamwood, UK",
              "Own the frontend of customer-facing ecommerce products in React, TypeScript and Next.js.",
            ],
            [
              "Sep 2021 – Sep 2023",
              "MSc Advanced Computer Science",
              "University of Hertfordshire, UK",
              "Full-time master's degree in the UK.",
            ],
            [
              "Jan 2019 – Sep 2021",
              "Frontend developer",
              "SMS-Magic (Screen-Magic Mobile Media) · Pune",
              "Built the React dashboards businesses used to send SMS campaigns, manage contacts and track results.",
            ],
            [
              "Apr 2018 – Jan 2019",
              "Junior web developer",
              "Mission India Group · Pune",
              "Built 10+ responsive websites in HTML, CSS, JavaScript and WordPress.",
            ],
          ].map(([when, role, org, what]) => (
            <li
              key={when}
              className="grid gap-2 border-b border-border py-6 md:grid-cols-12 md:gap-6"
              data-reveal-item
            >
              <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground md:col-span-3 md:pt-1">
                {when}
              </span>
              <div className="md:col-span-4">
                <p className="font-display text-2xl font-bold tracking-tight">{role}</p>
                <p className="text-sm text-muted-foreground">{org}</p>
              </div>
              <p className="text-muted-foreground md:col-span-5">{what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="writing"
        aria-labelledby="writing-title"
        className="border-t border-ink px-5 py-24 md:px-10"
      >
        <div className="mb-10 grid gap-4 md:grid-cols-12">
          <h2
            id="writing-title"
            className="font-display text-4xl font-bold tracking-tight md:col-span-6 md:text-5xl"
            data-reveal-item
          >
            Writing
          </h2>
          <p
            className="max-w-sm text-muted-foreground md:col-span-4 md:col-start-9 md:self-end"
            data-reveal-item
          >
            Short articles on LinkedIn about performance, accessibility and 3D on the web.
          </p>
        </div>
        <ul className="grid gap-3 md:grid-cols-3">
          {ARTICLES.map((a) => (
            <li key={a.href} className="flex" data-reveal-item>
              <a
                href={a.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="group flex w-full flex-col justify-between gap-8 border border-ink bg-card p-6 transition-colors hover:bg-ink hover:text-primary-foreground"
              >
                <div>
                  <p className="flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-wider text-muted-foreground group-hover:text-stone">
                    <span>LinkedIn article</span>
                    <span>{a.topic}</span>
                  </p>
                  <h3 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight">
                    {a.title}
                  </h3>
                </div>
                <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                  Read on LinkedIn
                  <ArrowRight
                    aria-hidden
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                  <ExternalLink aria-hidden className="ml-auto h-4 w-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-ink px-5 py-24 md:px-10">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          What people I worked with say
        </h2>
        <div className="mt-10 grid gap-3 md:grid-cols-12">
          {QUOTES.map((q) => (
            <figure
              key={q.who}
              className={cn(
                "flex flex-col justify-between gap-8 rounded border border-ink bg-card p-6 md:p-8",
                q.span,
                q.featured && "border-l-4 border-l-primary",
              )}
              data-reveal-item
            >
              <blockquote
                className={cn(
                  "font-display font-semibold leading-snug tracking-tight",
                  q.featured ? "text-2xl md:text-4xl" : "text-xl md:text-2xl",
                )}
              >
                "{q.text}"
              </blockquote>
              <figcaption className="font-mono text-xs uppercase tracking-wider">
                {q.who} <span className="text-muted-foreground">/ {q.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="contact" className="px-5 py-24 md:px-10 md:py-40">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Hiring a frontend engineer in the UK?
        </p>
        <button
          onClick={copy}
          data-cursor={copied ? "done" : "copy"}
          className="mt-4 block text-left font-display text-[9vw] font-extrabold leading-none tracking-tight transition-colors hover:text-primary md:text-[7vw]"
        >
          {EMAIL}
        </button>
        <p className="mt-4 h-5 font-mono text-xs" aria-live="polite">
          {copied ? "Copied to clipboard." : "Click to copy the address."}
        </p>
        <div className="mt-16 flex flex-wrap gap-6 font-mono text-xs uppercase tracking-wider">
          <a href={GITHUB} className="hover:text-primary">
            GitHub
          </a>
          <a href={LINKEDIN} className="hover:text-primary">
            LinkedIn
          </a>
          <a href={FIGMA} className="hover:text-primary">
            Figma
          </a>
          <a href={CASES} className="hover:text-primary">
            Case studies
          </a>
          <a href="/cv" className="hover:text-primary">
            CV
          </a>
          <a
            href="/akash-cv.pdf"
            download="Akash-Kumar-CV-Frontend-Engineer.pdf"
            className="hover:text-primary"
          >
            Download CV (PDF)
          </a>
          <span className="text-muted-foreground">Open to full-time roles in the UK</span>
        </div>
      </section>
    </main>
  );
}
