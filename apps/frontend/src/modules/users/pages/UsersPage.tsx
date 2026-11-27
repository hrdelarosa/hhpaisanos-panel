import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "wouter";
import { PagePagination } from "@/components/page-pagination";
import { QueryFeedback } from "@/components/query-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/format-date";
import { pagination, queryString } from "@/lib/list-params";
import { usersQueryOptions } from "../queries/user-query-options";

export function UsersPage() {
  const [params, setParams] = useSearchParams();
  const { page, limit } = pagination(params);
  const search = params.get("search")?.trim().slice(0, 150);
  const status = params.get("isActive");
  const isActive = status === "true" ? true : status === "false" ? false : undefined;
  const users = useQuery(usersQueryOptions({ page, limit, search, isActive }));
  const searchQuery = queryString({ page, limit, search, isActive });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Usuarios</h1>
        <Link
          href="/users/new"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-strong"
        >
          Nuevo usuario
        </Link>
      </div>
      <form
        key={`${search}:${status}`}
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          setParams(
            queryString({
              search: String(values.get("search")).trim(),
              isActive: String(values.get("isActive")),
              limit,
            }),
          );
        }}
      >
        <label className="grid flex-1 gap-1 text-sm font-medium sm:max-w-xs">
          Buscar usuario
          <Input
            name="search"
            type="search"
            maxLength={150}
            defaultValue={search ?? ""}
            placeholder="Nombre o usuario"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Estado
          <select
            name="isActive"
            defaultValue={status ?? ""}
            className="h-9 rounded-md border border-input bg-card px-2"
          >
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        </label>
        <Button type="submit" variant="outline">
          Filtrar
        </Button>
        {(search || isActive !== undefined) && (
          <Link href="/users" className="px-2 py-2 text-sm font-medium text-primary underline">
            Limpiar
          </Link>
        )}
      </form>
      <QueryFeedback
        pending={users.isPending}
        error={users.error}
        retry={() => void users.refetch()}
      />
      {users.data && (
        <>
          {users.data.items.length === 0 ? (
            <p className="text-muted-foreground">No se encontraron usuarios.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    {["Nombre", "Usuario", "Estado", "Último acceso"].map((label) => (
                      <th key={label} scope="col" className="px-4 py-3">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.data.items.map((user) => (
                    <tr key={user.id} className="border-t border-border">
                      <td className="px-4 py-3">
                        <Link
                          className="font-semibold text-primary underline"
                          href={`/users/${user.id}?${searchQuery}`}
                        >
                          {user.fullName}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{user.username}</td>
                      <td className="px-4 py-3">{user.isActive ? "Activo" : "Inactivo"}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatDate(user.lastLoginAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <PagePagination
            {...users.data}
            changePage={(next) => setParams(queryString({ page: next, limit, search, isActive }))}
          />
        </>
      )}
    </>
  );
}
