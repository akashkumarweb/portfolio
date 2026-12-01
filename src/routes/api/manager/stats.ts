import { createFileRoute } from "@tanstack/react-router";

import { handleStats } from "@/lib/manager/handlers";

export const Route = createFileRoute("/api/manager/stats")({
  server: { handlers: { GET: ({ request }) => handleStats(request) } },
});
