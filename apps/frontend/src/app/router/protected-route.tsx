import type { PropsWithChildren } from "react";
import { Redirect, useLocation, useSearch } from "wouter";
import { QueryFeedback } from "@/components/query-feedback";
import { useAuth } from "@/modules/auth";
import { AppLayout } from "../layouts/AppLayout";
import { routes } from "./routes";

export function ProtectedRoute({ children }: PropsWithChildren) {
  const auth = useAuth();
  const [pathname] = useLocation();
  const search = useSearch();

  if (auth.isPending || auth.isError) {
    return (
      <main className="grid min-h-svh place-items-center px-6">
        <QueryFeedback
          pending={auth.isPending}
          loadingText="Restaurando sesión…"
          error={auth.error}
          retry={() => void auth.refetch()}
        />
      </main>
    );
  }

  if (!auth.data) {
    const path = pathname + (search ? `?${search}` : "");
    return <Redirect to={`${routes.auth.login}?returnTo=${encodeURIComponent(path)}`} replace />;
  }
  return <AppLayout>{children}</AppLayout>;
}
