import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { QueryFeedback } from "@/components/query-feedback";
import { Button } from "@/components/ui/button";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { formatDate } from "@/lib/format-date";
import { changePassword, getSessions, revokeSession } from "../api/auth.api";
import { PasswordInput } from "../components/PasswordInput";
import { useLogout } from "../hooks/useLogout";
import { setSession } from "../queries/session-cache";

const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Escribe tu contraseña actual")
      .max(128, "Usa hasta 128 caracteres"),
    newPassword: z
      .string()
      .min(15, "Escribe al menos 15 caracteres")
      .max(128, "Usa hasta 128 caracteres"),
  })
  .refine((values) => values.currentPassword !== values.newPassword, {
    path: ["newPassword"],
    message: "La nueva contraseña debe ser distinta de la actual",
  });

export function AccountPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Mi cuenta</h1>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <ChangePassword />
        <Sessions />
      </div>
    </>
  );
}

function ChangePassword() {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: changePassword,
    gcTime: 0,
    onSuccess: () => {
      toast.success("Contraseña actualizada. Vuelve a iniciar sesión.");
      setSession(client, null);
    },
  });
  const form = useValidatedForm({
    formSchema: passwordSchema,
    defaultValues: { currentPassword: "", newPassword: "" },
    onSubmit: (values) => mutation.mutate(values),
  });
  return (
    <section
      aria-labelledby="change-password"
      className="grid gap-4 rounded-xl border border-border bg-card p-6"
    >
      <h2 id="change-password" className="text-lg font-semibold">
        Cambiar contraseña
      </h2>
      <form noValidate className="grid gap-4" onSubmit={form.handleSubmit}>
        <PasswordInput
          {...form.register("currentPassword")}
          id="current-password"
          label="Contraseña actual"
          autoComplete="current-password"
          disabled={mutation.isPending}
          error={form.errors.currentPassword?.message}
        />
        <PasswordInput
          {...form.register("newPassword")}
          id="new-password"
          label="Nueva contraseña"
          autoComplete="new-password"
          disabled={mutation.isPending}
          error={form.errors.newPassword?.message}
        />
        {mutation.error && (
          <p role="alert" className="text-sm text-destructive">
            {mutation.error.message}
          </p>
        )}
        <Button type="submit" disabled={mutation.isPending} className="justify-self-start">
          {mutation.isPending ? "Guardando…" : "Cambiar contraseña"}
        </Button>
      </form>
    </section>
  );
}

function Sessions() {
  const client = useQueryClient();
  const sessions = useQuery({
    queryKey: ["sessions"],
    queryFn: ({ signal }) => getSessions(signal),
  });
  const logout = useLogout();
  const revoke = useMutation({
    mutationFn: revokeSession,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Sesión revocada");
    },
  });
  const pending = revoke.isPending || logout.isPending;
  const error = revoke.error ?? logout.error;

  return (
    <section
      aria-labelledby="sessions-title"
      className="grid gap-4 rounded-xl border border-border bg-card p-6"
    >
      <h2 id="sessions-title" className="text-lg font-semibold">
        Sesiones
      </h2>
      <QueryFeedback
        pending={sessions.isPending}
        error={sessions.error}
        retry={() => void sessions.refetch()}
      />
      {sessions.data && (
        <>
          {sessions.data.length === 0 && (
            <p className="text-sm text-muted-foreground">No hay sesiones registradas.</p>
          )}
          <ul className="divide-y divide-border">
            {sessions.data.map((session) => {
              const active =
                !session.revokedAt &&
                Date.parse(session.idleExpiresAt) > Date.now() &&
                Date.parse(session.absoluteExpiresAt) > Date.now();
              return (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="text-sm">
                    <p className="font-medium">
                      {session.isCurrent
                        ? "Sesión actual"
                        : session.revokedAt
                          ? "Sesión revocada"
                          : active
                            ? "Sesión activa"
                            : "Sesión vencida"}
                    </p>
                    <p className="text-muted-foreground">
                      Última actividad {formatDate(session.lastActivityAt)}
                    </p>
                  </div>
                  {active && !session.isCurrent && (
                    <Button
                      variant="outline"
                      disabled={pending}
                      onClick={() => revoke.mutate(session.id)}
                    >
                      Revocar
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          <Button
            variant="outline"
            className="justify-self-start"
            disabled={pending}
            onClick={() => logout.mutate(true)}
          >
            Cerrar todas las sesiones
          </Button>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>
      )}
    </section>
  );
}
