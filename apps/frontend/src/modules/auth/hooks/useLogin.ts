import { useMutation, useQueryClient } from "@tanstack/react-query";

import { login } from "../api/auth.api";
import { authQueryKeys } from "../queries/auth-query-keys";
import { setSession } from "../queries/session-cache";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    gcTime: 0,
    onMutate: () => queryClient.cancelQueries({ queryKey: authQueryKeys.currentUser() }),
    onSuccess: (user) => setSession(queryClient, user),
  });
}
