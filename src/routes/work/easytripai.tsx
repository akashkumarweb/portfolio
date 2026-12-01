import { createFileRoute } from "@tanstack/react-router";
import { CaseStudy, S, accent, type Case } from "@/components/site/CaseStudy";

const c: Case = {
  kicker: "Case study · AI travel planner · UK startup",
  title: "EasyTripAI",
  lede: "A travel planner that turns a few preferences into a full day-by-day itinerary with a live map. Built in React and Next.js for a UK travel tech startup.",
  facts: [
    ["Company", "UK travel tech startup"],
    ["My role", "Frontend lead"],
    ["Stack", "Next.js, Radix UI, Tailwind, GPT-4, MapTiler"],
    ["Focus", "Token theming, AI UI states"],
  ],
  stats: [
    ["30s", "to plan a trip, down from 15 minutes"],
    ["+50%", "user engagement"],
    ["+30%", "user retention"],
  ],
  problem:
    "Planning a trip meant juggling tabs: blogs, maps, booking sites. The startup wanted a planner that could produce a personalised itinerary in seconds, show it on a map, and still feel trustworthy when the AI took a moment to answer.",
  role: [
    "Built the Next.js app and its component layer on Radix primitives, so menus, dialogs and tabs were accessible from day one.",
    "Set up a design token system in Tailwind that powers light and dark mode from one source.",
    "Designed the loading, streaming and error states for GPT-4 responses so users always knew what was happening.",
    "Connected MapTiler so each itinerary day draws its route and stops on an interactive map.",
    "Used server rendering and image optimisation to keep first load fast on mobile.",
  ],
  sketches: [
    {
      caption: "Preference form",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 13 L187 138 L13 137 Z" />
          <path
            {...S}
            className="s2"
            d="M28 34 L120 34 M28 50 L172 51 L171 64 L28 63 Z M28 78 L172 79 L171 92 L28 91 Z"
          />
          <circle {...S} className="s3" cx="36" cy="108" r="5" />
          <circle {...S} className="s3" cx="66" cy="108" r="5" />
          <circle {...accent} className="s3" cx="96" cy="108" r="5" />
          <path {...accent} className="s4" d="M120 118 L172 117 L172 130 L121 131 Z" />
        </svg>
      ),
    },
    {
      caption: "Itinerary + map split",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z M92 12 L93 138" />
          <path
            {...S}
            className="s2"
            d="M22 28 L80 28 M22 44 L72 44 M22 60 L80 60 M22 76 L66 76 M22 92 L80 92"
          />
          <polyline {...accent} className="s3" points="110,120 128,92 150,100 166,60 176,40" />
          <circle {...accent} className="s4" cx="110" cy="120" r="4" />
          <circle {...accent} className="s4" cx="150" cy="100" r="4" />
          <circle {...accent} className="s4" cx="176" cy="40" r="4" />
        </svg>
      ),
    },
    {
      caption: "AI streaming state",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path {...S} className="s2" d="M28 32 L150 32 M28 46 L168 46 M28 60 L110 60" />
          <path {...accent} className="s3" d="M28 80 L90 80" />
          <path {...S} className="s3" d="M96 80 L104 80" />
          <path {...S} className="s4" d="M28 104 C 50 96, 70 112, 92 104 S 134 96, 160 104" />
          <path {...S} className="s4" d="M28 120 L120 120" />
        </svg>
      ),
    },
  ],
  decisions: [
    {
      h: "Radix over a full UI kit",
      p: "Unstyled primitives gave accessible behaviour without fighting someone else's look. The brand lives in tokens, not in overrides.",
    },
    {
      h: "One token set, two themes",
      p: "Colours, spacing and type are tokens, so dark mode is a variable swap instead of a second stylesheet. New screens get both themes for free.",
    },
    {
      h: "Design the wait, not just the answer",
      p: "AI responses take a few seconds. Skeletons, streamed text and clear retry states kept users from refreshing or leaving.",
    },
    {
      h: "Map as a companion, not the page",
      p: "The itinerary is the main read on mobile. The map sits beside it on desktop and behind a tab on small screens.",
    },
  ],
  outcome:
    "Planning dropped from around 15 minutes to 30 seconds. Engagement went up 50% and retention 30%, and the token system meant the team could add screens without redoing the theme work.",
  live: { href: "https://akashbuilds.com/case-studies/easytripai", label: "Original write-up" },
  next: { to: "/work/sponsorjobfinder", label: "Sponsor Job Finder" },
};

export const Route = createFileRoute("/work/easytripai")({
  head: () => ({
    meta: [
      { title: "EasyTripAI case study · Akash Kumar, Frontend Engineer" },
      {
        name: "description",
        content:
          "How Akash Kumar built an AI travel planner in Next.js and Radix UI that cut planning time from 15 minutes to 30 seconds.",
      },
      { property: "og:title", content: "EasyTripAI case study · Akash Kumar" },
      {
        property: "og:description",
        content:
          "AI travel planner in Next.js: planning time from 15 minutes to 30 seconds, engagement +50%.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <CaseStudy c={c} />,
});
