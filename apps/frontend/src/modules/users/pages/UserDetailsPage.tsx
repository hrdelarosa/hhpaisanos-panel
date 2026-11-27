import type { UserResponse } from "@hhpaisanos/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link, useSearch } from "wouter";
import { QueryFeedback } from "@/components/query-feedback";
import { Button } from "@/components/ui/button";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { formatDate } from "@/lib/format-date";
import { authQueryKeys, setSession, useAuth } from "@/modules/auth";
import { PasswordInput } from "@/modules/auth/components/PasswordInput";
import { changeUserStatus, resetUserPassword, updateUser } from "../api/users.api";
import { UserForm } from "../components/UserForm";
import { userQueryKeys, userQueryOptions } from "../queries/user-query-options";
import { resetPasswordSchema } from "../schemas/user-form.schema";

export function UserDetailsPage({ id }: { id: string }) {
  const query = useQuery(userQueryOptions(id));
  const search = useSearch();
  return (
    <>
      <Link
        href={search ? `/users?${search}` : "/users"}
        className="text-sm font-medium text-primary underline"
      >
        Volver a usuarios
      </Link>
      <QueryFeedback
        pending={query.isPending}
        error={query.error}
        retry={() => void query.refetch()}
      />
      {query.data && <UserDetails key={id} user={query.data} />}
    </>
  );
}

function UserDetails({ user }: { user: UserResponse }) {
  const client = useQueryClient();
  const isSelf = useAuth().data?.id === user.id;
  function save(updated: UserResponse, message: string) {
    client.setQueryData(userQueryKeys.detail(user.id), updated);
    void client.invalidateQueries({ queryKey: userQueryKeys.lists });
    toast.success(message);
  }
  const profile = useMutation({
    mutationFn: (data: { fullName: string; username: string }) => updateUser(user.id, data),
    onSuccess: (updated) => {
      save(updated, "Usuario actualizado");
      if (isSelf) void client.invalidateQueries({ queryKey: authQueryKeys.currentUser() });
    },
  });
  const status = useMutation({
    mutationFn: (isActive: boolean) => changeUserStatus(user.id, isActive),
    onSuccess: (updated) => {
      save(updated, updated.isActive ? "Cuenta activada" : "Cuenta desactivada");
      if (isSelf && !updated.isActive) setSession(client, null);
    },
  });
  const password = useMutation({
    mutationFn: (value: string) => resetUserPassword(user.id, value),
    gcTime: 0,
    onSuccess: (updated) => {
      passwordForm.reset();
      save(updated, "Contraseña restablecida");
      if (isSelf) setSession(client, null);
    },
  });
  const passwordForm = useValidatedForm({
    formSchema: resetPasswordSchema,
    defaultValues: { password: "" },
    onSubmit: ({ password: value }) => password.mutate(value),
  });

  return (
    <>
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{user.fullName}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user.isActive ? "Cuenta activa" : "Cuenta inactiva"} · Último acceso{" "}
          {formatDate(user.lastLoginAt)}
        </p>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="profile-title"
          className="grid gap-4 rounded-xl border border-border bg-card p-6"
        >
          <h2 id="profile-title" className="text-lg font-semibold">
            Datos de usuario
          </h2>
          <UserForm
            key={`${user.username}:${user.fullName}`}
            user={user}
            pending={profile.isPending}
            error={profile.error}
            save={({ username, fullName }) => profile.mutate({ username, fullName })}
          />
        </section>
        <div className="grid gap-5">
          <section
            aria-labelledby="status-title"
            className="grid gap-3 rounded-xl border border-border bg-card p-6"
          >
            <h2 id="status-title" className="text-lg font-semibold">
              Estado de la cuenta
            </h2>
            {user.isActive && (
              <p className="text-sm text-muted-foreground">
                Al desactivar esta cuenta se cierran sus sesiones.
              </p>
            )}
            {status.error && (
              <p role="alert" className="text-sm text-destructive">
                {status.error.message}
              </p>
            )}
            <Button
              className="justify-self-start"
              variant={user.isActive ? "destructive" : "outline"}
              disabled={status.isPending}
              onClick={() => {
                if (!user.isActive || window.confirm(`¿Desactivar la cuenta de ${user.fullName}?`))
                  status.mutate(!user.isActive);
              }}
            >
              {status.isPending
                ? "Guardando…"
                : user.isActive
                  ? "Desactivar cuenta"
                  : "Activar cuenta"}
            </Button>
          </section>
          <section
            aria-labelledby="password-title"
            className="grid gap-3 rounded-xl border border-border bg-card p-6"
          >
            <h2 id="password-title" className="text-lg font-semibold">
              Restablecer contraseña
            </h2>
            <p className="text-sm text-muted-foreground">
              Al guardar una contraseña nueva se cierran las sesiones de esta cuenta.
            </p>
            <form noValidate className="grid gap-3" onSubmit={passwordForm.handleSubmit}>
              <PasswordInput
                {...passwordForm.register("password")}
                id="reset-user-password"
                label="Nueva contraseña"
                autoComplete="new-password"
                error={passwordForm.errors.password?.message}
                disabled={password.isPending}
              />
              {password.error && (
                <p role="alert" className="text-sm text-destructive">
                  {password.error.message}
                </p>
              )}
              <Button
                type="submit"
                variant="outline"
                disabled={password.isPending}
                className="justify-self-start"
              >
                {password.isPending ? "Guardando…" : "Restablecer contraseña"}
              </Button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
