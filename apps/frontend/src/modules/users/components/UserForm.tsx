import type { UserResponse } from "@hhpaisanos/shared";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useValidatedForm } from "@/hooks/useValidatedForm";
import { PasswordInput } from "@/modules/auth/components/PasswordInput";
import { createUserSchema, userProfileSchema } from "../schemas/user-form.schema";

type Values = z.infer<typeof createUserSchema>;
const editSchema = userProfileSchema.extend({ password: z.string() });

export function UserForm({
  user,
  pending,
  error,
  save,
}: {
  user?: UserResponse;
  pending: boolean;
  error: Error | null;
  save: (values: Values) => void;
}) {
  const { register, errors, handleSubmit } = useValidatedForm({
    formSchema: user ? editSchema : createUserSchema,
    defaultValues: { username: user?.username ?? "", fullName: user?.fullName ?? "", password: "" },
    onSubmit: save,
  });

  return (
    <form noValidate onSubmit={handleSubmit}>
      <FieldGroup>
        <Field data-invalid={Boolean(errors.fullName)}>
          <FieldLabel htmlFor="user-full-name">Nombre completo</FieldLabel>
          <Input
            {...register("fullName")}
            id="user-full-name"
            disabled={pending}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "user-full-name-error" : undefined}
          />
          <FieldError id="user-full-name-error">{errors.fullName?.message}</FieldError>
        </Field>
        <Field data-invalid={Boolean(errors.username)}>
          <FieldLabel htmlFor="user-username">Nombre de usuario</FieldLabel>
          <Input
            {...register("username")}
            id="user-username"
            disabled={pending}
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? "user-username-error" : undefined}
          />
          <FieldError id="user-username-error">{errors.username?.message}</FieldError>
        </Field>
        {!user && (
          <PasswordInput
            {...register("password")}
            id="user-password"
            label="Contraseña inicial"
            autoComplete="new-password"
            disabled={pending}
            error={errors.password?.message}
          />
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
        <Button className="self-start" type="submit" disabled={pending}>
          {pending ? "Guardando…" : user ? "Guardar cambios" : "Crear usuario"}
        </Button>
      </FieldGroup>
    </form>
  );
}
