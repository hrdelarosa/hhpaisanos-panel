import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { queryString } from "@/lib/list-params";
import { auditActions, auditEntities } from "../constants/audit.constants";
import { auditDateForInput, auditFilters } from "../queries/audit-search-params";

const selectClass = "h-9 min-w-0 rounded-md border border-input bg-card px-2";

export function AuditFilters({
  params,
  limit,
  apply,
}: {
  params: URLSearchParams;
  limit: number;
  apply: (search: string) => void;
}) {
  const [error, setError] = useState("");
  const valuesKey = auditFilters.map((key) => params.get(key) ?? "").join("|");
  return (
    <form
      key={valuesKey}
      className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const values: Record<string, string | number> = { limit };
        for (const key of auditFilters) {
          const value = String(data.get(key) ?? "").trim();
          if (!value) continue;
          if (key === "createdFrom" || key === "createdTo") {
            const date = new Date(value);
            if (Number.isNaN(date.getTime())) {
              setError("Introduce una fecha válida.");
              return;
            }
            const original = params.get(key);
            values[key] =
              original && auditDateForInput(original) === value ? original : date.toISOString();
          } else {
            values[key] = value;
          }
        }
        if (
          values.createdFrom &&
          values.createdTo &&
          new Date(values.createdFrom) > new Date(values.createdTo)
        ) {
          setError("La fecha final debe ser igual o posterior a la inicial.");
          return;
        }
        setError("");
        apply(queryString(values));
      }}
    >
      <label className="grid gap-1 text-sm font-medium">
        Acción
        <select className={selectClass} name="action" defaultValue={params.get("action") ?? ""}>
          <option value="">Todas</option>
          {Object.entries(auditActions).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Entidad
        <select
          className={selectClass}
          name="entityType"
          defaultValue={params.get("entityType") ?? ""}
        >
          <option value="">Todas</option>
          {Object.entries(auditEntities).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Desde{" "}
        <Input
          type="datetime-local"
          step={1}
          name="createdFrom"
          defaultValue={auditDateForInput(params.get("createdFrom"))}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Hasta{" "}
        <Input
          type="datetime-local"
          step={1}
          name="createdTo"
          defaultValue={auditDateForInput(params.get("createdTo"))}
        />
      </label>
      {Object.entries({
        userId: "ID de usuario",
        entityId: "ID de entidad",
        sessionId: "ID de sesión",
      }).map(([key, label]) => (
        <label key={key} className="grid gap-1 text-sm font-medium">
          {label}
          <Input name={key} maxLength={36} defaultValue={params.get(key) ?? ""} />
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
        <Button variant="outline" type="submit">
          Aplicar filtros
        </Button>
        {auditFilters.some((key) => params.has(key)) && (
          <Link
            href="/audit"
            onClick={() => setError("")}
            className="px-2 py-2 text-sm font-medium text-primary underline"
          >
            Limpiar
          </Link>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
