import { createFileRoute } from "@tanstack/react-router";
import { CaseStudy, S, accent, type Case } from "@/components/site/CaseStudy";

const c: Case = {
  kicker: "Case study · UK ecommerce · Own store",
  title: "AM Stores",
  lede: "A UK ecommerce store for pure copper water bottles, built around a simple evening-to-morning ritual. Free UK delivery, 30-day returns and back-in-stock alerts.",
  facts: [
    ["Type", "Direct-to-consumer store"],
    ["My role", "Design and frontend"],
    ["Range", "3 finishes, 950 ml"],
    ["Focus", "Brand story, product pages, trust"],
  ],
  problem:
    "Copper bottles are sold everywhere, often cheaply and with vague claims. The store needed to feel premium, explain the product in seconds, and make UK shoppers trust a new brand enough to buy, or at least sign up for a restock alert.",
  role: [
    "Designed the storefront around a three-step ritual: fill before bed, let it rest, drink at first light.",
    "Built a 'find your finish' range page comparing shiny, hammered and matte bottles at a glance.",
    "Put trust signals where people hesitate: UK stock, free delivery, 30-day returns and secure checkout.",
    "Added back-in-stock alerts so out-of-stock products still collect interested buyers.",
    "Kept wording careful and plain, with no health promises the brand can't back up.",
  ],
  sketches: [
    {
      caption: "Ritual-led homepage",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path {...S} className="s2" d="M24 36 L96 36 M24 50 L84 50 M24 64 L90 64" />
          <path
            {...accent}
            className="s3"
            d="M132 30 C 124 40, 124 52, 128 60 L 124 118 L 160 118 L 156 60 C 160 52, 160 40, 152 30 Z"
          />
          <path {...accent} className="s4" d="M24 84 L70 84 L70 98 L24 98 Z" />
        </svg>
      ),
    },
    {
      caption: "Find your finish",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <path
            {...S}
            className="s2"
            d="M24 24 L70 24 L70 96 L24 96 Z M132 24 L176 24 L176 96 L132 96 Z"
          />
          <path {...accent} className="s3" d="M78 24 L124 24 L124 96 L78 96 Z" />
          <path
            {...S}
            className="s4"
            d="M24 110 L60 110 M80 110 L116 110 M134 110 L170 110 M24 122 L48 122 M80 122 L104 122 M134 122 L158 122"
          />
        </svg>
      ),
    },
    {
      caption: "Trust strip and restock alert",
      art: (
        <svg viewBox="0 0 200 150" className="h-full w-full">
          <path {...S} d="M12 12 L188 12 L188 138 L12 138 Z" />
          <circle {...S} className="s2" cx="40" cy="40" r="8" />
          <circle {...S} className="s2" cx="80" cy="40" r="8" />
          <circle {...S} className="s2" cx="120" cy="40" r="8" />
          <circle {...S} className="s2" cx="160" cy="40" r="8" />
          <path {...S} className="s3" d="M30 78 L170 78 M30 92 L130 92" />
          <path {...S} className="s4" d="M30 108 L130 108 L130 124 L30 124 Z" />
          <path {...accent} className="s4" d="M136 108 L170 108 L170 124 L136 124 Z" />
        </svg>
      ),
    },
  ],
  decisions: [
    {
      h: "Sell the habit, then the bottle",
      p: "The ritual explains why someone would want copper before asking them to choose a product.",
    },
    {
      h: "Three choices, not thirty",
      p: "A small range with clear differences (shine, texture, grip) makes deciding easy.",
    },
    {
      h: "Out of stock is still a lead",
      p: "Restock alerts turn a 'coming soon' page into a list of people ready to buy at launch.",
    },
    {
      h: "Trust before the basket",
      p: "Delivery, returns and UK stock are repeated near every buy button, where first-time buyers hesitate.",
    },
  ],
  outcome:
    "A calm, premium storefront for a new UK brand, ready for launch with restock alerts collecting demand. It shows the ecommerce side of my work: product pages, trust and conversion details.",
  live: { href: "https://amstores.co.uk", label: "Visit amstores.co.uk" },
  next: { to: "/work/easytripai", label: "EasyTripAI" },
};

export const Route = createFileRoute("/work/amstores")({
  head: () => ({
    meta: [
      { title: "AM Stores case study · Akash Kumar, Frontend Engineer" },
      {
        name: "description",
        content:
          "How Akash Kumar designed a premium UK ecommerce store for copper water bottles, built around trust and a simple ritual.",
      },
      { property: "og:title", content: "AM Stores case study · Akash Kumar" },
      {
        property: "og:description",
        content:
          "A UK copper bottle store: ritual-led homepage, three finishes, trust signals and restock alerts.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <CaseStudy c={c} />,
});
