import type { QueryClient } from "@tanstack/react-query";
import type { AuthMeResponse } from "@hhpaisanos/shared";
import { advanceSessionGeneration } from "@/lib/api/auth-session-events";
import { authQueryKeys } from "./auth-query-keys";

export function setSession(client: QueryClient, user: AuthMeResponse | null) {
  advanceSessionGeneration();
  void client.cancelQueries({ queryKey: authQueryKeys.currentUser() });
  client.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
  client.setQueryData(authQueryKeys.currentUser(), user);
}
