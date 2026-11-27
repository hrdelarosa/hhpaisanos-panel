import { z } from "zod";

export const userProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Escribe al menos 3 caracteres")
    .max(50, "Usa hasta 50 caracteres")
    .regex(/^[a-z0-9._-]+$/, "Usa letras, números, puntos, guiones o guion bajo"),
  fullName: z
    .string()
    .trim()
    .min(3, "Escribe al menos 3 caracteres")
    .max(150, "Usa hasta 150 caracteres"),
});
export const newUserPassword = z
  .string()
  .min(15, "Escribe al menos 15 caracteres")
  .max(128, "Usa hasta 128 caracteres");
export const createUserSchema = userProfileSchema.extend({ password: newUserPassword });
export const resetPasswordSchema = z.object({ password: newUserPassword });
