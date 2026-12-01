import { createFileRoute } from "@tanstack/react-router";

import { handleLogin } from "@/lib/manager/handlers";

export const Route = createFileRoute("/api/manager/login")({
  server: { handlers: { POST: ({ request }) => handleLogin(request) } },
});
