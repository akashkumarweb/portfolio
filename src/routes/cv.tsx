import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/site/ThemeToggle";

/*
 * Akash Kumar's CV. One source of truth for the /cv page and for public/akash-cv.pdf,
 * which is printed from this page (see README, "Updating the CV").
 * Single column, plain headings and real text so applicant tracking systems can read it.
 * Facts only: everything here also appears in src/lib/portfolio-knowledge.ts.
 */

const PDF_HREF = "/akash-cv.pdf";
const PDF_NAME = "Akash-Kumar-CV-Frontend-Engineer.pdf";

export const Route = createFileRoute("/cv")({
  head: () => ({
    meta: [
      {
        title: "CV · Akash Kumar, Frontend Engineer (React, TypeScript, Next.js) · London, UK",
      },
      {
        name: "description",
        content:
          "CV of Akash Kumar, frontend engineer in London with 6+ years in React, TypeScript and Next.js. Design systems, accessibility and ecommerce. 1 month notice.",
      },
      { property: "og:title", content: "CV · Akash Kumar, Frontend Engineer" },
      { property: "og:url", content: "https://akashbuilds.com/cv" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Cv,
});

const CONTACT: { label: string; href: string }[] = [
  { label: "contact@akashbuilds.com", href: "mailto:contact@akashbuilds.com" },
  { label: "akashbuilds.com", href: "https://akashbuilds.com" },
  {
    label: "linkedin.com/in/akashbuilds",
    href: "https://www.linkedin.com/in/akashbuilds/",
  },
  {
    label: "github.com/akashkumarweb",
    href: "https://github.com/akashkumarweb",
  },
];

const SKILLS: [string, string][] = [
  [
    "Languages and frameworks",
    "TypeScript, JavaScript, React, Next.js, HTML5, CSS3, SASS, Tailwind CSS",
  ],
  [
    "UI and design systems",
    "Radix UI, Storybook, design tokens (Figma Variables, Style Dictionary), Figma to code, light and dark theming",
  ],
  [
    "Quality",
    "Accessibility (WCAG 2.1 AA), performance (95+ Lighthouse), server rendering, responsive design",
  ],
  ["Other tools", "Three.js / React Three Fiber, Chart.js, Firebase, WebSockets, WordPress"],
  ["Tooling and ways of working", "Git, GitHub Actions, npm, Jira, Agile teams, code review"],
];

type Job = {
  role: string;
  org: string;
  where: string;
  when: string;
  points: string[];
};

const EXPERIENCE: Job[] = [
  {
    role: "Frontend Engineer",
    org: "Netrix Ltd",
    where: "Borehamwood, UK · On-site",
    when: "Oct 2023 – Present",
    points: [
      "Own the frontend of customer-facing ecommerce products in React, TypeScript and Next.js, from design handoff to production.",
      "Build token-driven component systems that teams reuse across pages and products.",
      "Keep pages accessible to WCAG 2.1 AA and fast to load.",
      "Review pull requests across the frontend codebase.",
    ],
  },
  {
    role: "Full-time postgraduate study",
    org: "University of Hertfordshire",
    where: "UK",
    when: "Sep 2021 – Sep 2023",
    points: ["MSc Advanced Computer Science (see Education), alongside frontend side projects."],
  },
  {
    role: "Frontend Developer",
    org: "SMS-Magic (Screen-Magic Mobile Media)",
    where: "Pune, India · On-site",
    when: "Jan 2019 – Sep 2021",
    points: [
      "Built the React dashboards businesses used to send SMS campaigns, manage contacts and track results.",
      "Delivered single-page applications in JavaScript and React, working closely with product and design.",
    ],
  },
  {
    role: "Junior Web Developer",
    org: "Mission India Group",
    where: "Pune, India · On-site",
    when: "Apr 2018 – Jan 2019",
    points: ["Built 10+ responsive websites in HTML, CSS, JavaScript and WordPress."],
  },
];

type Project = { name: string; link?: string; meta: string; points: string[] };

const PROJECTS: Project[] = [
  {
    name: "EasyTripAI",
    meta: "Frontend lead · UK travel tech startup · Next.js, Radix UI, Tailwind, GPT-4, MapTiler",
    points: [
      "Cut trip planning time from 15 minutes to 30 seconds; user engagement up 50% and retention up 30%.",
      "Built the component layer on Radix primitives, a Tailwind token system for light and dark mode, and the loading, streaming and error states for GPT-4 responses.",
    ],
  },
  {
    name: "ASTP4KT Design System",
    meta: "React, Storybook, Figma Variables, Style Dictionary",
    points: [
      "40+ accessible React components, documented in Storybook and driven by design tokens.",
      "The organisation's site redesign took traffic from 9K to 12K in a month, with engagement up 25% and membership conversions up 8%.",
    ],
  },
  {
    name: "Sponsor Job Finder",
    link: "sponsorjobfinder.co.uk",
    meta: "Own product, live · designed and built end to end",
    points: [
      "UK job search for visa seekers: every employer is matched against the Home Office register of 129,160 licensed sponsors, every advert is read for sponsorship wording, and salaries are checked against Skilled Worker thresholds.",
      "Includes a CV scorer, CV tailoring against an advert, a plain Word export for applicant tracking systems and an application tracker.",
    ],
  },
  {
    name: "UK Sponsor List",
    link: "sponsorlist.co.uk",
    meta: "Own product, live · design, frontend and SEO",
    points: [
      "Searchable version of the GOV.UK register of 127,221 licensed sponsors, refreshed daily, with city and industry filters, an instant licence checker and search-friendly landing pages.",
    ],
  },
  {
    name: "CryptoAnalysis",
    meta: "React, TypeScript, Chart.js, Firebase",
    points: [
      "Real-time crypto tracker with 95+ Lighthouse scores, 1,000+ coins tracked and 25,000+ watchlists.",
    ],
  },
  {
    name: "AM Stores",
    link: "amstores.co.uk",
    meta: "UK ecommerce store · design and frontend",
    points: [
      "Storefront, range comparison page, trust signals beside every buy button and back-in-stock alerts.",
    ],
  },
  {
    name: "Helix UI",
    link: "github.com/akashkumarweb/helix-ui",
    meta: "Open source, in development",
    points: ["React and TypeScript component library exploring design tokens and accessibility."],
  },
];

const EDUCATION: [string, string, string][] = [
  ["MSc Advanced Computer Science", "University of Hertfordshire, UK", "2021 – 2023"],
  ["BEng Electrical and Electronics", "Savitribai Phule Pune University, India", ""],
];

const btn =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-opacity";

function Cv() {
  return (
    <div className="cv-screen min-h-screen bg-background text-foreground">
      <header className="cv-toolbar sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="/" className="font-mono text-xs uppercase tracking-wider hover:text-primary">
            <span aria-hidden>←</span> Akash Kumar
          </a>
          <div className="flex items-center gap-2">
            <ClientOnly fallback={<span className="w-8" />}>
              <ThemeToggle />
            </ClientOnly>
            <button
              type="button"
              onClick={() => window.print()}
              className={`${btn} hidden border border-ink hover:bg-ink hover:text-background sm:inline-flex`}
            >
              Print
            </button>
            <a
              href={PDF_HREF}
              download={PDF_NAME}
              className={`${btn} bg-primary text-primary-foreground hover:opacity-90`}
            >
              Download PDF
            </a>
          </div>
        </div>
      </header>

      <main className="cv-wrap mx-auto max-w-4xl px-0 py-0 sm:px-6 sm:py-10">
        <article className="cv-page border-border bg-card px-5 py-8 text-card-foreground sm:rounded sm:border sm:px-12 sm:py-12">
          <header className="cv-head border-b-2 border-ink pb-5">
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Akash Kumar
            </h1>
            <p className="cv-title mt-1 text-lg font-semibold text-primary">
              Frontend Engineer · React, TypeScript, Next.js
            </p>
            <p className="cv-contact mt-3 flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span>London, UK</span>
              {CONTACT.map((c) => (
                <span key={c.href}>
                  <span aria-hidden className="mr-2">
                    ·
                  </span>
                  <a
                    href={c.href}
                    className="underline-offset-4 hover:text-primary hover:underline"
                  >
                    {c.label}
                  </a>
                </span>
              ))}
            </p>
            <p className="cv-avail mt-3 font-mono text-xs uppercase tracking-wider">
              1 month notice · Full-time, permanent · Open to UK roles: on-site, hybrid or remote
            </p>
          </header>

          <section className="cv-section" aria-labelledby="cv-profile">
            <h2 id="cv-profile" className="cv-h">
              Profile
            </h2>
            <p className="leading-relaxed">
              Frontend engineer with 6+ years shipping production interfaces in React, TypeScript
              and Next.js. Since October 2023 I have owned the frontend of customer-facing ecommerce
              products at Netrix in the UK. I specialise in UI architecture, design systems and
              accessibility (WCAG 2.1 AA). I work straight from Figma with designers and build
              typed, Storybook-documented components that teams reuse, so new pages take days, not
              weeks. Small pull requests, tests where they matter and written notes on trade-offs
              keep reviews quick. MSc Advanced Computer Science, University of Hertfordshire.
            </p>
          </section>

          <section className="cv-section" aria-labelledby="cv-skills">
            <h2 id="cv-skills" className="cv-h">
              Key skills
            </h2>
            <dl className="cv-skills grid gap-y-1.5 text-sm sm:grid-cols-[13rem_1fr] sm:gap-x-4">
              {SKILLS.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="mb-1.5 sm:mb-0">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="cv-section" aria-labelledby="cv-exp">
            <h2 id="cv-exp" className="cv-h">
              Experience
            </h2>
            <ol className="space-y-5">
              {EXPERIENCE.map((j) => (
                <li key={j.when} className="cv-item">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-semibold">
                      {j.role} <span className="font-normal text-muted-foreground">·</span> {j.org}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground">{j.when}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{j.where}</p>
                  <ul className="cv-bullets mt-1.5 text-sm leading-relaxed">
                    {j.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          <section className="cv-section" aria-labelledby="cv-projects">
            <h2 id="cv-projects" className="cv-h">
              Selected projects
            </h2>
            <ol className="space-y-4">
              {PROJECTS.map((p) => (
                <li key={p.name} className="cv-item">
                  <h3 className="font-semibold">
                    {p.name}
                    {p.link && (
                      <>
                        {" "}
                        <span className="font-normal text-muted-foreground">·</span>{" "}
                        <a
                          href={`https://${p.link}`}
                          className="font-normal text-primary underline-offset-4 hover:underline"
                        >
                          {p.link}
                        </a>
                      </>
                    )}
                  </h3>
                  <p className="text-sm text-muted-foreground">{p.meta}</p>
                  <ul className="cv-bullets mt-1.5 text-sm leading-relaxed">
                    {p.points.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          <section className="cv-section" aria-labelledby="cv-edu">
            <h2 id="cv-edu" className="cv-h">
              Education
            </h2>
            <ul className="space-y-1.5 text-sm">
              {EDUCATION.map(([d, s, y]) => (
                <li key={d} className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span>
                    <span className="font-semibold">{d}</span> · {s}
                  </span>
                  {y && <span className="font-mono text-xs text-muted-foreground">{y}</span>}
                </li>
              ))}
            </ul>
          </section>
        </article>

        <p className="cv-note px-5 py-8 text-center font-mono text-xs text-muted-foreground sm:px-0">
          Prefer a file?{" "}
          <a
            href={PDF_HREF}
            download={PDF_NAME}
            className="text-primary underline underline-offset-4"
          >
            Download the PDF
          </a>{" "}
          (A4, 2 pages).
          <span className="cv-privacy mt-2 block">
            Views and downloads are counted anonymously, with no cookies.{" "}
            <a href="/privacy" className="underline underline-offset-4 hover:text-primary">
              Privacy
            </a>
          </span>
        </p>
      </main>
    </div>
  );
}
