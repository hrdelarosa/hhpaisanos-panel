import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { UNAUTHORIZED_EVENT, getSessionGeneration } from "@/lib/api/auth-session-events";
import { setSession } from "../queries/session-cache";

export function AuthSessionListener() {
  const client = useQueryClient();
  useEffect(() => {
    function onUnauthorized(event: Event) {
      if ((event as CustomEvent<number>).detail === getSessionGeneration()) {
        setSession(client, null);
      }
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [client]);
  return null;
}
