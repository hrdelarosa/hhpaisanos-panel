import { Redirect, useSearch } from "wouter";
import { LoginPage, useAuth } from "@/modules/auth";

import { AuthLayout } from "../layouts/AuthLayout";
import { safeReturnTo } from "./return-to";

export function LoginRoute() {
  const auth = useAuth();
  const search = useSearch();
  if (auth.data) {
    const returnTo = new URLSearchParams(search).get("returnTo");
    return <Redirect to={safeReturnTo(returnTo)} replace />;
  }

  return (
    <AuthLayout>
      <LoginPage />
    </AuthLayout>
  );
}
