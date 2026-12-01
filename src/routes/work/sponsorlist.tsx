import { createFileRoute } from "@tanstack/react-router";
import { CaseStudy, S, accent, type Case } from "@/components/site/CaseStudy";

const c: Case = {
  kicker: "Case study · Own product · Live",
  title: "UK Sponsor List",
  lede: "A searchable version of the Home Office register of licensed Skilled Worker sponsors, updated daily from GOV.UK, with city and industry pages and an instant licence checker.",
  facts: [
    ["Type", "Self-built product"],
    ["My role", "Design, frontend and SEO"],
    ["Data", "Official GOV.UK register"],
    ["Status", "Live, updated daily"],
  ],
  stats: [
    ["127,221", "licensed sponsors, searchable"],
    ["Daily", "refresh from GOV.UK"],
    ["3", "steps: find, verify, apply"],
  ],
  problem:
    "The official sponsor register is a huge spreadsheet. It's hard to search on a phone, it can't be filtered by city or industry, and most people only want one answer: can this company sponsor me?",
  role: [
    "Turned the raw register into fast search with filters for city, industry and rating.",
    "Built an instant checker that confirms whether a named company holds a current licence.",
    "Created city and category pages (London, Manchester, care homes, tech) so people land straight on useful results from search engines.",
    "Designed free CV templates, cover letters and checklists as a resource hub.",
    "Linked the register to SponsorReady, a CV-to-job matching app that suggests three focused roles.",
  ],
  sketches: [
    {
      caption: "One search box",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path {...S} className="s2" d="M40 40 L160 40 M60 54 L140 54" />
          <path {...S} className="s3" d="M30 74 L140 74 L140 92 L30 92 Z" />
          <path {...accent} className="s3" d="M144 74 L170 74 L170 92 L144 92 Z" />
          <path {...S} className="s4" d="M30 112 L58 112 M66 112 L96 112 M104 112 L130 112" />
        </svg>
      ),
    },
    {
      caption: "City and industry pages",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path
            {...S}
            className="s2"
            d="M24 26 L70 26 L70 62 L24 62 Z M78 26 L124 26 L124 62 L78 62 Z M132 26 L176 26 L176 62 L132 62 Z"
          />
          <path {...accent} className="s3" d="M24 72 L70 72 L70 108 L24 108 Z" />
          <path
            {...S}
            className="s3"
            d="M78 72 L124 72 L124 108 L78 108 Z M132 72 L176 72 L176 108 L132 108 Z"
          />
          <path {...S} className="s4" d="M24 122 L100 122" />
        </svg>
      ),
    },
    {
      caption: "Licence checker result",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path {...S} className="s2" d="M30 34 L170 34 L170 50 L30 50 Z" />
          <circle {...accent} className="s3" cx="52" cy="90" r="16" />
          <path {...accent} className="s4" d="M44 90 l6 6 l10 -12" />
          <path {...S} className="s4" d="M80 82 L166 82 M80 98 L140 98" />
        </svg>
      ),
    },
  ],
  decisions: [
    {
      h: "Official data only",
      p: "Every listing comes from the GOV.UK register. No scraped guesses about who 'might' sponsor, which keeps the product trustworthy.",
    },
    {
      h: "Pages people search for",
      p: "City and industry pages match how people actually search, like 'sponsor companies in Manchester', so the site gets found without ads.",
    },
    {
      h: "Answer the one question fast",
      p: "The checker gives a clear yes or no on licence status before showing any detail.",
    },
    {
      h: "A path, not a dead end",
      p: "Search leads to verify, then to preparing an application, so visitors leave with a next step.",
    },
  ],
  outcome:
    "A live, self-run product that makes a 127,000-row government dataset easy to use on any device. It grew into a family of tools, including Sponsor Job Finder and SponsorReady.",
  live: { href: "https://sponsorlist.co.uk", label: "Visit sponsorlist.co.uk" },
  next: { to: "/work/amstores", label: "AM Stores" },
};

export const Route = createFileRoute("/work/sponsorlist")({
  head: () => ({
    meta: [
      { title: "UK Sponsor List case study · Akash Kumar, Frontend Engineer" },
      {
        name: "description",
        content:
          "How Akash Kumar turned the Home Office register of 127,000+ licensed sponsors into a fast, searchable site.",
      },
      { property: "og:title", content: "UK Sponsor List case study · Akash Kumar" },
      {
        property: "og:description",
        content:
          "127,221 licensed UK sponsors, searchable by city and industry, updated daily from GOV.UK.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <CaseStudy c={c} />,
});
