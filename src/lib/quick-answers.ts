// Written answers for the chat's suggestion chips. They answer instantly in the
// browser, cost nothing, and keep working when the AI limit or quota is reached.
// Keep them in line with portfolio-knowledge.ts.

export const QUICK_ANSWERS: { question: string; answer: string }[] = [
  {
    question: "What has Akash built with React and TypeScript?",
    answer:
      "Most of his work is React and TypeScript:\n\n" +
      "- **Sponsor Job Finder**, a UK visa job search he designed and built end to end.\n" +
      "- **EasyTripAI**, an AI travel planner where he was frontend lead (planning time down from 15 minutes to 30 seconds).\n" +
      "- **ASTP4KT Design System**, 40+ accessible components documented in Storybook.\n" +
      "- **CryptoAnalysis**, a real-time tracker with 95+ Lighthouse scores.\n\n" +
      "Day to day he owns the frontend of ecommerce products at Netrix Ltd.",
  },
  {
    question: "Tell me about the Sponsor Job Finder project.",
    answer:
      "Sponsor Job Finder (sponsorjobfinder.co.uk) is a UK job search for people who need a visa. " +
      "Every employer is matched against the Home Office register of licensed sponsors, adverts are read for sponsorship wording, " +
      "and salaries are checked against the Skilled Worker threshold. It also has a CV scorer, CV tailoring and an application tracker. " +
      "Akash designed and built the whole product.",
  },
  {
    question: "Does he have design system experience?",
    answer:
      "Yes, it is one of his specialisms. He built the **ASTP4KT Design System**: 40+ accessible React components in Storybook, " +
      "driven by design tokens from Figma Variables and Style Dictionary. At EasyTripAI he built a Tailwind token system for light and dark mode on Radix primitives.",
  },
  {
    question: "What is his notice period and availability?",
    answer:
      "Akash is open to full-time, permanent frontend roles anywhere in the UK (on-site, hybrid or remote). " +
      "His notice period is **1 month**, and he is happy to do live coding or a take-home task. Contact: contact@akashbuilds.com.",
  },
];
