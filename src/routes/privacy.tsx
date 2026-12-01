import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy · Akash Kumar" },
      {
        name: "description",
        content: "How akashbuilds.com counts visits: no cookies, no IP addresses stored.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <main className="min-h-screen bg-background px-5 py-16 text-foreground">
      <article className="mx-auto max-w-2xl">
        <a href="/" className="font-mono text-xs uppercase tracking-wider hover:text-primary">
          <span aria-hidden>←</span> Akash Kumar
        </a>
        <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight">Privacy</h1>
        <div className="mt-6 space-y-4 leading-relaxed">
          <p>
            This site counts visits with{" "}
            <a
              href="https://www.goatcounter.com"
              className="text-primary underline underline-offset-4"
            >
              GoatCounter
            </a>
            , a privacy-friendly analytics service, so I can see how many people view or download my
            CV. It uses no cookies, no ads and no cross-site tracking.
          </p>
          <p>
            For each page view or CV download it records the page, the time, the website you came
            from, any <code className="font-mono text-sm">ref</code> tag in the link you followed,
            your country, screen size and browser. It does not store your IP address or anything
            that identifies you, and this site keeps no visitor data of its own.
          </p>
          <p>
            If your browser sends Do Not Track or Global Privacy Control, nothing is counted.
            GoatCounter's own policy is at{" "}
            <a
              href="https://www.goatcounter.com/help/privacy"
              className="text-primary underline underline-offset-4"
            >
              goatcounter.com/help/privacy
            </a>
            .
          </p>
          <p>
            Questions? Email{" "}
            <a
              href="mailto:contact@akashbuilds.com"
              className="text-primary underline underline-offset-4"
            >
              contact@akashbuilds.com
            </a>
            .
          </p>
        </div>
      </article>
    </main>
  );
}
