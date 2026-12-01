import { createFileRoute } from "@tanstack/react-router";
import { CaseStudy, S, accent, type Case } from "@/components/site/CaseStudy";

const c: Case = {
  kicker: "Case study · Own product · Live",
  title: "Sponsor Job Finder",
  lede: "A job search for people who need a UK visa. Every employer is checked against the Home Office register of licensed sponsors, and every advert is read for what it says about sponsorship and pay.",
  facts: [
    ["Type", "Self-built product"],
    ["My role", "Design, frontend and product"],
    ["Users", "International job seekers"],
    ["Status", "Live and in use"],
  ],
  stats: [
    ["129,160", "licensed sponsors matched against the register"],
    ["3", "checks on every job: licence, advert, salary"],
    ["5", "CV checks, each lost point with a reason and a fix"],
  ],
  problem:
    "International candidates waste weeks applying to jobs that can never sponsor them. Job boards rarely say if an employer holds a licence, and most adverts say nothing about sponsorship or whether the pay meets visa rules.",
  role: [
    "Designed and built the whole product end to end, from search to results, CV tools and account settings.",
    "Matched employer names exactly against the sponsor register, and show 'no exact match' rather than guess.",
    "Read each advert for sponsorship wording and hide jobs that rule it out, with a filter to show them again.",
    "Compared salary with the Skilled Worker threshold and the going rate for the job's occupation code.",
    "Built a CV scorer, CV tailoring against an advert, a plain Word export for applicant tracking systems, and an application tracker.",
  ],
  sketches: [
    {
      caption: "Search first",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path {...S} className="s2" d="M30 40 L170 40 M30 52 L130 52" />
          <path
            {...S}
            className="s3"
            d="M30 76 L96 76 L96 92 L30 92 Z M102 76 L142 76 L142 92 L102 92 Z"
          />
          <path {...accent} className="s4" d="M148 76 L172 76 L172 92 L148 92 Z" />
          <path {...S} className="s4" d="M30 114 L80 114 M90 114 L140 114" />
        </svg>
      ),
    },
    {
      caption: "Job card with evidence",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M14 18 L186 18 L186 132 L14 132 Z" />
          <path {...S} className="s2" d="M28 36 L130 36 M28 50 L96 50" />
          <path {...accent} className="s3" d="M30 76 l6 6 l10 -12" />
          <path {...S} className="s3" d="M54 76 L140 76" />
          <path {...accent} className="s3" d="M30 96 l6 6 l10 -12" />
          <path {...S} className="s3" d="M54 96 L150 96" />
          <path {...S} className="s4" d="M32 112 L42 122 M42 112 L32 122" />
          <path {...S} className="s4" d="M54 117 L120 117" />
        </svg>
      ),
    },
    {
      caption: "CV score and fixes",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <circle {...S} cx="56" cy="64" r="28" />
          <path {...accent} className="s2" d="M56 36 A 28 28 0 1 1 30 74" />
          <path
            {...S}
            className="s3"
            d="M104 40 L170 40 M104 56 L160 56 M104 72 L170 72 M104 88 L150 88"
          />
          <path {...accent} className="s4" d="M28 116 L172 116" />
        </svg>
      ),
    },
  ],
  decisions: [
    {
      h: "Show evidence, not promises",
      p: "The product never says a job 'sponsors visas'. It shows two separate signals, the register and the advert text, so users judge for themselves.",
    },
    {
      h: "Say when data is missing",
      p: "No pay in the advert or no exact employer match is stated plainly. Honest gaps build more trust than a confident guess.",
    },
    {
      h: "Employer's own copy wins",
      p: "When the same job appears on a board and the employer's careers page, the direct copy is shown, and expired jobs are removed.",
    },
    {
      h: "Useful from the first visit",
      p: "Everyone gets real results, evidence and their top CV fixes straight away. The basic truth about a job is never locked away.",
    },
  ],
  outcome:
    "A live product that I designed, built and run myself, end to end. It shows how I handle messy real data, edge cases and copy that has to be precise because people make visa decisions on it.",
  live: { href: "https://www.sponsorjobfinder.co.uk", label: "Visit sponsorjobfinder.co.uk" },
  next: { to: "/work/sponsorlist", label: "UK Sponsor List" },
};

export const Route = createFileRoute("/work/sponsorjobfinder")({
  head: () => ({
    meta: [
      { title: "Sponsor Job Finder case study · Akash Kumar, Frontend Engineer" },
      {
        name: "description",
        content:
          "How Akash Kumar designed and built a UK job search that checks every employer against the Home Office sponsor register.",
      },
      { property: "og:title", content: "Sponsor Job Finder case study · Akash Kumar" },
      {
        property: "og:description",
        content:
          "A self-built UK job search for visa seekers: licence, advert and salary checks on every job.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <CaseStudy c={c} />,
});
