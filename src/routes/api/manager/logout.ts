import { createFileRoute } from "@tanstack/react-router";

import { handleLogout } from "@/lib/manager/handlers";

export const Route = createFileRoute("/api/manager/logout")({
  server: { handlers: { POST: ({ request }) => handleLogout(request) } },
});
