import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "../api/auth.api";
import { authQueryKeys } from "../queries/auth-query-keys";

export function useAuth() {
  return useQuery({
    queryKey: authQueryKeys.currentUser(),
    queryFn: ({ signal }) => getCurrentUser({ signal }),
    retry: false,
    staleTime: 30_000,
  });
}
