import { z } from "zod";

export const loginFormSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "El usuario debe tener al menos 3 caracteres")
    .max(50, "El usuario no puede exceder 50 caracteres")
    .regex(/^[a-z0-9._-]+$/, "Usa letras, números, puntos, guiones o guion bajo"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "La contraseña no puede exceder 128 caracteres"),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
