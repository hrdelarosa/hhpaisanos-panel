import type { UserResponse } from '@hhpaisanos/shared'
import { useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { FormDialog } from '@/components/form-dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { PasswordInput } from '@/modules/auth/components/PasswordInput'
import { setSession, useAuth } from '@/modules/auth'
import { changeUserPassword } from '../api/users.api'
import { userQueryKeys } from '../queries/user-query-keys'
import { changeUserPasswordFormSchema } from '../schemas/user-form.schema'
import { useValidatedForm } from '@/hooks/useValidatedForm'

interface Props {
  user: UserResponse
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function UserPassword({ user, open, onOpenChange }: Props) {
  const queryClient = useQueryClient()
  const currentUser = useAuth().data
  const mutation = useMutation({
    mutationFn: ({ password }: { password: string; confirmPassword: string }) =>
      changeUserPassword({ id: user.id, input: { password } }),
    onSuccess: async () => {
      onOpenChange(false)
      toast.success('Contraseña actualizada', {
        description: `Se restableció la contraseña de “${user.fullName}”.`,
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userQueryKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(user.id) }),
      ])
      if (currentUser?.id === user.id) setSession(queryClient, null)
    },
    onError: (error) => {
      toast.error('No se pudo cambiar la contraseña', {
        description: error.message,
      })
    },
  })
  const { register, handleSubmit, errors, reset } = useValidatedForm({
    formSchema: changeUserPasswordFormSchema,
    defaultValues: { password: '', confirmPassword: '' },
    onSubmit: (values) => mutation.mutate(values),
  })

  useEffect(() => {
    if (!open && !mutation.isPending) reset({ password: '', confirmPassword: '' })
  }, [open, mutation.isPending, reset])

  function handleOpenChange(nextOpen: boolean) {
    if (mutation.isPending) return
    reset({ password: '', confirmPassword: '' })
    mutation.reset()
    onOpenChange(nextOpen)
  }

  return (
    <FormDialog
      mode="edit"
      module="contraseña"
      title="Cambiar contraseña"
      submitLabel="Cambiar contraseña"
      description={`Defina una nueva contraseña para la cuenta de ${user.fullName}. Las sesiones activas se cerrarán.`}
      open={open}
      onOpenChange={handleOpenChange}
      onSubmit={handleSubmit}
      isPending={mutation.isPending}
      error={mutation.error}
    >
      <Field data-invalid={!!errors.password}>
        <FieldLabel htmlFor={`user-password-${user.id}`}>Nueva contraseña</FieldLabel>
        <PasswordInput
          {...register('password')}
          id={`user-password-${user.id}`}
          label="Nueva contraseña"
          autoComplete="new-password"
          disabled={mutation.isPending}
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? `user-password-${user.id}-error` : undefined}
        />
        <FieldError id={`user-password-${user.id}-error`}>
          {errors.password?.message}
        </FieldError>
      </Field>

      <Field data-invalid={!!errors.confirmPassword}>
        <FieldLabel htmlFor={`user-confirm-password-${user.id}`}>
          Confirmar contraseña
        </FieldLabel>
        <PasswordInput
          {...register('confirmPassword')}
          id={`user-confirm-password-${user.id}`}
          label="Confirmar contraseña"
          autoComplete="new-password"
          disabled={mutation.isPending}
          aria-invalid={!!errors.confirmPassword}
          aria-describedby={errors.confirmPassword ? `user-confirm-password-${user.id}-error` : undefined}
        />
        <FieldError id={`user-confirm-password-${user.id}-error`}>
          {errors.confirmPassword?.message}
        </FieldError>
      </Field>
    </FormDialog>
  )
}
