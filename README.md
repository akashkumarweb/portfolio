<div align="center">

# Akash Kumar · Portfolio

**Frontend Engineer · React, TypeScript, Next.js · London, UK**

The source code for [**akashbuilds.com**](https://akashbuilds.com), my personal portfolio.
A server-rendered React site with a 3D hero, motion-driven interactions, in-depth case studies,
a printable CV and a streaming "Ask" chat that answers questions about my work.

[![Live site](https://img.shields.io/badge/Live-akashbuilds.com-0A0A0A?style=for-the-badge)](https://akashbuilds.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-akashbuilds-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/akashbuilds/)
[![Email](https://img.shields.io/badge/Email-contact%40akashbuilds.com-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:contact@akashbuilds.com)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![TanStack Start](https://img.shields.io/badge/TanStack_Start-FF4154?style=flat-square&logo=reactquery&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?style=flat-square&logo=bun&logoColor=white)

</div>

---

## About me

I'm a frontend engineer with **6+ years** shipping production interfaces in React, TypeScript and Next.js.
I currently own the frontend of customer-facing ecommerce products at **Netrix**, and I specialise in
**design systems**, **Figma-to-code delivery** and **accessibility (WCAG 2.1 AA)**. I hold an
**MSc in Advanced Computer Science** from the University of Hertfordshire.

> **Open to frontend engineer roles anywhere in the UK** · on-site, hybrid or remote · 1 month notice

## Highlights from the work featured on the site

| Project                                                   | What it is                                                                                  | Results                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **ASTP4KT Design System**                                 | 40+ accessible React components, documented in Storybook and driven by design tokens        | Site redesign took traffic from 9K to 12K in a month, membership conversions up 8% |
| **EasyTripAI**                                            | AI travel planner for a UK startup (Next.js, Radix UI, Tailwind, MapTiler). Frontend lead   | Planning time cut from 15 minutes to 30 seconds, engagement +50%, retention +30%   |
| **CryptoAnalysis**                                        | Real-time crypto tracker in React, TypeScript, Chart.js and Firebase                        | 95+ Lighthouse scores, 1,000+ coins tracked, 25,000+ watchlists                    |
| **[Sponsor Job Finder](https://sponsorjobfinder.co.uk)**  | Self-built UK job search for visa seekers, matched against the Home Office sponsor register | Live product with CV scoring, CV tailoring and an application tracker              |
| **[UK Sponsor List](https://sponsorlist.co.uk)**          | Searchable version of the 127,000-row GOV.UK sponsor register                               | Refreshed daily, with city and industry pages and an instant licence checker       |
| **[Helix UI](https://github.com/akashkumarweb/helix-ui)** | Open-source React and TypeScript component library (in development)                         | Exploring design tokens and accessibility                                          |

## Features of this site

- **Server-side rendering** with TanStack Start and file-based routing, with per-page titles, descriptions, Open Graph tags, canonical URLs, a generated `sitemap.xml` and 301 redirects from old URLs (see [SEO and redirects](#seo-and-redirects)).
- **Interactive 3D hero** built with Three.js and React Three Fiber, lazy-loaded so it never blocks first paint.
- **Motion details**: a context-aware custom cursor, text that reacts to the pointer, tilt cards, scroll-linked progress and reveal-on-scroll sections.
- **"Ask" chat**: a streaming chat that answers questions about my projects, stack and availability. It is grounded only in the content of this site, runs on the Gemini API through a validated server route, and keeps the API key on the server. Per-visitor rate limits, a daily cap, a question length limit and short answers keep it on the free tier, and the suggestion chips answer instantly from written text even when the AI limit is reached.
- **Writing strip**: three LinkedIn articles on performance, accessibility and 3D, shown as cards on the homepage. They open on LinkedIn in a new tab, with no separate blog page or menu entry.
- **Case study pages** for Sponsor Job Finder, UK Sponsor List, EasyTripAI and AM Stores, each covering the problem, my role, decisions and outcomes.
- **For recruiters**: a hero card with years of experience, location, notice period and contract type plus one-click Email and CV buttons, a detailed quick-facts panel, testimonials from colleagues, and a printable `/cv` page plus a downloadable PDF CV.
- **CV analytics**: cookie-free counts of `/cv` views and CV PDF downloads through [GoatCounter](https://www.goatcounter.com)'s free hosted dashboard, with tracked recruiter links (`/cv?ref=acme-recruiter`), referrers, countries, devices and browsers. The numbers are on a password-locked `/manager` page that search engines can't index.
- **Mobile menu**: a full-screen index that wipes open from the Menu button, with large numbered links that rise in turn, the current section marked, Email and Download CV buttons, social links and the theme toggle. It is a proper modal dialog: focus is trapped, Escape closes it, the page is scroll-locked, every target is at least 44px and reduced-motion settings are respected.
- **Dark theme by default**, rendered on the server so there's no flash on load. Visitors can switch to light, and that choice is remembered.
- **Accessibility**: semantic markup, visible focus states and controls that work from the keyboard.
- **Error handling**: custom error and 404 pages, and server errors render a proper page instead of a blank screen.

## Tech stack

| Area              | Tools                                                     |
| ----------------- | --------------------------------------------------------- |
| Framework         | React 19, TanStack Start, TanStack Router, TanStack Query |
| Language          | TypeScript (strict mode)                                  |
| Styling           | Tailwind CSS v4, Lucide icons                             |
| 3D and motion     | Three.js, React Three Fiber, Drei                         |
| Server            | Nitro, server routes with streaming responses             |
| Build and tooling | Vite, Bun, ESLint, Prettier                               |
| Testing           | Vitest, Testing Library, jsdom                            |

## Getting started

**Requirements:** [Bun](https://bun.sh) (or Node.js 22+).

```bash
git clone https://github.com/akashkumarweb/<repo-name>.git
cd <repo-name>
bun install

# Environment variables are only needed for the Ask chat and CV analytics
cp .env.example .env
# set GEMINI_API_KEY in .env (free key from https://aistudio.google.com/apikey)

# http://localhost:3000
bun run dev
```

### Scripts

| Command                      | What it does                                    |
| ---------------------------- | ----------------------------------------------- |
| `bun run dev`                | Start the development server                    |
| `bun run build`              | Build for production into `.output/`            |
| `bun run preview`            | Preview the production build                    |
| `bun run test`               | Run the test suite                              |
| `bun run lint`               | Lint the codebase                               |
| `bun run format`             | Format the codebase with Prettier               |
| `bun run ref-link "Company"` | Print a tracked CV link, e.g. `/cv?ref=company` |

### Environment variables

| Variable                | Required         | Description                                                                                                                        |
| ----------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`        | For the Ask chat | Server-side Google AI Studio key used by `/api/ask`. The rest of the site works without it.                                        |
| `GEMINI_MODEL`          | No               | Overrides the chat model (default `gemini-3.1-flash-lite`).                                                                        |
| `GEMINI_DAILY_CAP`      | No               | Most AI answers the site gives per day, resetting at midnight Pacific (default `200`).                                             |
| `VITE_GOATCOUNTER_CODE` | No               | Overrides the GoatCounter site code (default `akashbuilds`, i.e. `akashbuilds.goatcounter.com`). Read at build time. Not a secret. |
| `GOATCOUNTER_API_TOKEN` | For `/manager`   | GoatCounter API key with the "Read statistics" permission. Server-side only; keep it secret.                                       |
| `MANAGER_PASSWORD`      | For `/manager`   | Password for the `/manager` lock screen, 12+ characters. `/manager` stays locked until it is set.                                  |

### Ask chat limits

Set in `src/lib/ask-limits.ts`. Each visitor gets 5 questions a minute and 25 a day, questions are capped at 500 characters, only the last 8 messages are sent, and answers are capped at 600 tokens and asked to stay under 120 words. When a limit or Google's free-tier quota is hit, the chat shows a friendly message pointing to the quick-answer chips and `/cv`. Counters live in server memory, so on hosts that run several instances each instance counts separately. Note that on the free tier Google may use prompts to improve its products, so the chat only ever sends public portfolio content and the visitor's question.

## The CV

- **Page:** [akashbuilds.com/cv](https://akashbuilds.com/cv) shows the CV as a clean, printable page (source: `src/routes/cv.tsx`). It has Print and Download PDF buttons, and a print stylesheet in `src/styles.css` turns it into a plain A4 document.
- **PDF:** `public/akash-cv.pdf`, served at `/akash-cv.pdf`. The nav, hero card, recruiter section and footer link to `/cv` or straight to the PDF.
- **Updating it:** edit `src/routes/cv.tsx`, run `bun run build && bun run preview`, open `/cv` in Chrome, print to PDF (A4, margins default, background graphics on) and save over `public/akash-cv.pdf`, so the file always matches the page.

## CV analytics

Counts who views the CV and who downloads the PDF, using [GoatCounter](https://www.goatcounter.com): a free, open-source, cookie-free analytics service with its own hosted dashboard. There is no database: GoatCounter stores the counts, and the private `/manager` page reads them from GoatCounter's API.

**What gets counted.** `src/components/site/Analytics.tsx` (mounted in the root layout) loads GoatCounter's script and logic in `src/lib/analytics.ts`:

- every page change is a page view, so CV views show up as the `/cv` path;
- a click on any link to `/akash-cv.pdf`, anywhere on the site, is counted as the event `cv-download`. The download is a normal link, so it still works if the tracker is blocked or fails;
- a tracked-link tag (`?ref=…`, or `utm_source`) is sent as the referrer, so it appears in GoatCounter's **Referrers** list. It is remembered for the rest of that browser tab, so a visitor who lands on `/?ref=acme` and then opens the CV or downloads the PDF is still credited to `acme`.

**Tracked links ("who").** Give each recruiter or company its own link:

```bash
bun run ref-link "Acme Recruiter" globex
# https://akashbuilds.com/cv?ref=acme-recruiter
# https://akashbuilds.com/cv?ref=globex
```

Or write one by hand: `https://akashbuilds.com/cv?ref=` plus letters, digits, `-`, `_` or `.`. `/manager` also has a link builder, and its **Recruiter links** table shows views and downloads per tag.

**The private page: `/manager`.** Shows CV views, CV downloads, the download rate, site visitors, a day-by-day chart, views and downloads per recruiter link, websites that sent people to the CV, top referrers and top pages, for 7, 30, 90 or 365 days.

- **Lock:** a password screen. The password is only in the `MANAGER_PASSWORD` env var and is checked on the server in constant time. Unlocking sets a signed, `HttpOnly`, `SameSite=Strict`, `Secure` cookie for 7 days (changing the password signs everyone out). **Lock** clears it. After 5 wrong passwords an IP has to wait 15 minutes.
- **Hidden:** `noindex` meta tag and `X-Robots-Tag` header, `Disallow: /manager` in `robots.txt`, left out of the sitemap and not linked from anywhere. Your own visits to it aren't counted.
- **Data:** `src/lib/manager/` calls GoatCounter's API on the server with `GOATCOUNTER_API_TOKEN` (never sent to the browser) and caches answers for a minute. Code: `src/routes/manager.tsx`, `src/routes/api/manager/`.

**Privacy.** No cookies for visitors, and the site stores nothing about visitors. GoatCounter doesn't store IP addresses; it filters bots on its side. Do Not Track and Global Privacy Control turn counting off. The visitor-facing note is at `/privacy`, linked under the CV.

**Setup.** Tracking is already on: the site loads GoatCounter's script for `akashbuilds.goatcounter.com` (the same `count.js` snippet GoatCounter gives you, added from `Analytics.tsx` with `no_onload` so client-side page changes are counted and `/manager` is skipped). For `/manager`:

1. In GoatCounter, go to **Settings → API**, create a key with **Read statistics** ticked.
2. Set `GOATCOUNTER_API_TOKEN=<that key>` and `MANAGER_PASSWORD=<12+ characters>` (`openssl rand -base64 18`) in `.env` and in your host's environment variables, then redeploy.
3. Open `https://akashbuilds.com/manager` and unlock it. To stop counting your own visits to the public pages, open `https://akashbuilds.com/#toggle-goatcounter` once in each of your browsers.

**Limits.** Someone who opens the PDF straight from a pasted link, without clicking on this site, isn't counted (the PDF is a static file). Ad blockers that block GoatCounter also stop counting for those visitors. Local `localhost` visits aren't counted.

## SEO and redirects

- **Sitemap:** `/sitemap.xml` is built from the route tree by `src/routes/sitemap[.]xml.ts` and `src/lib/sitemap.ts`, so new pages appear on their own. API routes, dynamic routes and pages marked `noindex` (currently `/cv`, `/privacy` and `/manager`) are left out. When you change a page, update its date in `LASTMOD` in `src/lib/sitemap.ts`; a test fails if a page has no date. `public/robots.txt` points crawlers to the sitemap.
- **Canonical URLs:** the root route adds `<link rel="canonical">` and `og:url` to every page, always `https://akashbuilds.com` with no trailing slash (`src/lib/site.ts`).
- **301 redirects:** `src/lib/redirects.ts` runs first in `src/server.ts`, so it works on any host. It folds everything into one hop:

| From                                                                                                                   | To                                    |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `http://…` and `www.akashbuilds.com`                                                                                   | `https://akashbuilds.com` (same path) |
| Any path with a trailing slash, e.g. `/cv/`                                                                            | Same path without it, e.g. `/cv`      |
| `/resume`                                                                                                              | `/cv`                                 |
| `/resume.pdf`, `/cv.pdf`, `/akash-cv-kumar.pdf`, `/akash-kumar-cv.pdf`, `/akash-resume.pdf`, `/akash-kumar-resume.pdf` | `/akash-cv.pdf`                       |
| `/case-studies/easytripai`                                                                                             | `/work/easytripai`                    |
| `/case-studies`, `/portfolio`, other `/case-studies/*` (ASTP, CryptoAnalysis, AI integration)                          | `/#work`                              |
| `/about`, `/contact`                                                                                                   | `/#about`, `/#contact`                |
| `/privacy-policy`                                                                                                      | `/privacy`                            |
| `/admin/analytics`                                                                                                     | `/manager`                            |
| `/services`, `/services/*`, `/blog`, `/blog/*`, `/terms`, `/home`, `/index.html`                                       | `/`                                   |

Paths match case-insensitively and query strings (such as `utm_` tags) are kept. To add one, add a line to `OLD_PATHS` in `src/lib/redirects.ts` and to this table. Tests are in `src/lib/seo.test.ts`.

- **Host and DNS:** `www.akashbuilds.com` needs a DNS record pointing at the same host as the apex so the www redirect can run, and the host should force HTTPS. If the host offers its own redirect rules (for example Vercel `redirects` or Cloudflare redirect rules), they can run first, and the app rules stay as the fallback.

## Project structure

```text
.
├── public/                 # Static files: CV PDF, favicon, robots.txt (points to the sitemap)
├── src/
│   ├── components/
│   │   ├── site/           # Custom site components: 3D hero, cursor, chat, case study layout
│   │   └── ui/             # Chart wrapper used by the dashboard
│   ├── hooks/              # Scroll and theme hooks
│   ├── lib/                # Utilities, error handling, chat knowledge base, limits, Gemini handler, sitemap, redirects and GoatCounter analytics
│   ├── routes/
│   │   ├── index.tsx       # Home page
│   │   ├── cv.tsx          # Printable CV
│   │   ├── work/           # Case study pages
│   │   ├── sitemap[.]xml.ts # Generated /sitemap.xml
│   │   ├── privacy.tsx     # Privacy note for the analytics
│   │   ├── manager.tsx     # Private, password-locked CV stats
│   │   └── api/            # ask.ts (chat), manager/ (login, logout, stats)
│   ├── server.ts           # Server entry: 301 redirects, then SSR with error handling
│   ├── start.ts            # Request middleware (errors, CSRF)
│   └── styles.css          # Tailwind theme and design tokens
├── scripts/ref-link.mjs    # Makes tracked CV links: bun run ref-link "Company"
├── vite.config.ts
└── package.json
```

## Contact

Happy to talk about frontend roles, design systems or product work.

- **Email:** [contact@akashbuilds.com](mailto:contact@akashbuilds.com)
- **Website:** [akashbuilds.com](https://akashbuilds.com)
- **LinkedIn:** [linkedin.com/in/akashbuilds](https://www.linkedin.com/in/akashbuilds/)
- **GitHub:** [github.com/akashkumarweb](https://github.com/akashkumarweb)
- **Figma:** [figma.com/@akashbuilds](https://www.figma.com/@akashbuilds)

---

<div align="center">
<sub>Designed and built by Akash Kumar.</sub>
</div>
