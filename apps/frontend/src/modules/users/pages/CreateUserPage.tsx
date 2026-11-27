import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { createUser } from "../api/users.api";
import { UserForm } from "../components/UserForm";
import { userQueryKeys } from "../queries/user-query-options";

export function CreateUserPage() {
  const client = useQueryClient();
  const [, navigate] = useLocation();
  const create = useMutation({
    mutationFn: createUser,
    gcTime: 0,
    onSuccess: (user) => {
      client.setQueryData(userQueryKeys.detail(user.id), user);
      void client.invalidateQueries({ queryKey: userQueryKeys.lists });
      toast.success("Usuario creado");
      navigate(`/users/${user.id}`);
    },
  });

  return (
    <section className="grid max-w-lg gap-5">
      <Link href="/users" className="text-sm font-medium text-primary underline">
        Volver a usuarios
      </Link>
      <h1 className="text-3xl font-semibold">Nuevo usuario</h1>
      <div className="rounded-xl border border-border bg-card p-6">
        <UserForm
          pending={create.isPending}
          error={create.error}
          save={(values) => create.mutate(values)}
        />
      </div>
    </section>
  );
}
