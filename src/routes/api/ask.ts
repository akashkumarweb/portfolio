import { createFileRoute } from "@tanstack/react-router";
import { handleAsk } from "@/lib/ask-handler";

// The logic lives in src/lib/ask-handler.ts so it can be tested without a server.
export const Route = createFileRoute("/api/ask")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          return await handleAsk(request);
        } catch (err) {
          console.error("Ask route error:", err);
          return Response.json(
            { error: "Something went wrong. Please try again.", code: "error" },
            { status: 500, headers: { "cache-control": "no-store" } },
          );
        }
      },
    },
  },
});
