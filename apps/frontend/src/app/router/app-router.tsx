import { Link, Route, Switch } from "wouter";
import { HomePage } from "@/app/home-page";
import { AccountPage } from "@/modules/auth";
import { AuditDetailsPage, AuditPage } from "@/modules/audit";
import { CreateUserPage, UserDetailsPage, UsersPage } from "@/modules/users";
import { LoginRoute } from "./login-route";
import { ProtectedRoute } from "./protected-route";

export function AppRouter() {
  return (
    <Switch>
      <Route path="/login" component={LoginRoute} />
      <Route>
        <ProtectedRoute>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/account" component={AccountPage} />
            <Route path="/users" component={UsersPage} />
            <Route path="/users/new" component={CreateUserPage} />
            <Route path="/users/:id">{({ id }) => <UserDetailsPage id={id} />}</Route>
            <Route path="/audit" component={AuditPage} />
            <Route path="/audit/:id">{({ id }) => <AuditDetailsPage id={id} />}</Route>
            <Route>
              <h1 className="text-3xl font-semibold">Página no encontrada</h1>
              <Link href="/" className="font-medium text-primary underline">
                Volver al inicio
              </Link>
            </Route>
          </Switch>
        </ProtectedRoute>
      </Route>
    </Switch>
  );
}
