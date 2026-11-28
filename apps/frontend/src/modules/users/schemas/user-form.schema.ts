import { z } from 'zod'
import { USER_CONSTRAINTS } from '@hhpaisanos/shared'

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(USER_CONSTRAINTS.username.minLength, `El usuario debe tener al menos ${USER_CONSTRAINTS.username.minLength} caracteres`)
  .max(USER_CONSTRAINTS.username.maxLength, `El usuario no puede superar los ${USER_CONSTRAINTS.username.maxLength} caracteres`)
  .regex(
    /^[a-zA-Z0-9._-]+$/,
    'Use únicamente letras, números, puntos, guiones y guiones bajos',
  )

const fullNameSchema = z
  .string()
  .trim()
  .min(USER_CONSTRAINTS.fullName.minLength, `El nombre completo debe tener al menos ${USER_CONSTRAINTS.fullName.minLength} caracteres`)
  .max(USER_CONSTRAINTS.fullName.maxLength, `El nombre no puede superar los ${USER_CONSTRAINTS.fullName.maxLength} caracteres`)

const createPasswordSchema = z
  .string()
  .min(USER_CONSTRAINTS.createPassword.minLength, `La contraseña debe tener al menos ${USER_CONSTRAINTS.createPassword.minLength} caracteres`)
  .max(USER_CONSTRAINTS.createPassword.maxLength, `La contraseña no puede superar los ${USER_CONSTRAINTS.createPassword.maxLength} caracteres`)

const changePasswordSchema = z
  .string()
  .min(USER_CONSTRAINTS.changePassword.minLength, `La contraseña debe tener al menos ${USER_CONSTRAINTS.changePassword.minLength} caracteres`)
  .max(USER_CONSTRAINTS.changePassword.maxLength, `La contraseña no puede superar los ${USER_CONSTRAINTS.changePassword.maxLength} caracteres`)

export const createUserFormSchema = z.object({
  username: usernameSchema,
  fullName: fullNameSchema,
  password: createPasswordSchema,
})

export const updateUserFormSchema = z.object({
  username: usernameSchema,
  fullName: fullNameSchema,
})

export const changeUserPasswordFormSchema = z
  .object({
    password: changePasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>
export type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>
export type ChangeUserPasswordFormValues = z.infer<
  typeof changeUserPasswordFormSchema
>
