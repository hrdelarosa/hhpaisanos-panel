import { Link, Route, Switch } from "wouter";
import { HomePage } from "@/app/home-page";

export function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route>
        <main className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="text-3xl font-semibold">Página no encontrada</h1>
          <Link href="/" className="mt-4 inline-block font-medium text-primary underline">
            Volver al inicio
          </Link>
        </main>
      </Route>
    </Switch>
  );
}
