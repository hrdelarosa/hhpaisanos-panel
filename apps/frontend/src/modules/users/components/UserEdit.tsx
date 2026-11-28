import type { UpdateUserRequest, UserResponse } from '@hhpaisanos/shared'
import { toast } from 'sonner'
import { FormDialog } from '@/components/form-dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useValidatedForm } from '@/hooks/useValidatedForm'
import { useUpdateUser } from '../hooks/useUpdateUser'
import { updateUserFormSchema } from '../schemas/user-form.schema'

interface Props {
  user: UserResponse
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function UserEdit({ user, open, onOpenChange }: Props) {
  const updateMutation = useUpdateUser()
  const { register, handleSubmit, errors, reset } = useValidatedForm({
    formSchema: updateUserFormSchema,
    defaultValues: {
      username: user.username,
      fullName: user.fullName,
    },
    onSubmit: (data) => {
      const input: UpdateUserRequest = {}

      if (data.username !== user.username) input.username = data.username
      if (data.fullName !== user.fullName) input.fullName = data.fullName

      if (Object.keys(input).length === 0) {
        onOpenChange(false)
        return
      }

      updateMutation.mutate(
        { id: user.id, input },
        {
          onSuccess: (updatedUser) => {
            onOpenChange(false)
            toast.success('Usuario actualizado', {
              description: `Los cambios de “${updatedUser.fullName}” se guardaron.`,
            })
          },
          onError: (error) => {
            toast.error('No se pudo actualizar el usuario', {
              description: error.message,
            })
          },
        },
      )
    },
  })

  function handleOpenChange(nextOpen: boolean) {
    reset({
      username: user.username,
      fullName: user.fullName,
    })
    updateMutation.reset()
    onOpenChange(nextOpen)
  }

  return (
    <FormDialog
      mode="edit"
      module="usuario"
      description="Actualice el nombre y usuario asociados a esta cuenta."
      open={open}
      onOpenChange={handleOpenChange}
      onSubmit={handleSubmit}
      isPending={updateMutation.isPending}
      error={updateMutation.error}
    >
      <Field data-invalid={!!errors.username}>
        <FieldLabel htmlFor={`user-username-${user.id}`}>Usuario</FieldLabel>
        <Input
          {...register('username')}
          id={`user-username-${user.id}`}
          autoComplete="off"
          disabled={updateMutation.isPending}
          aria-invalid={!!errors.username}
          aria-describedby={
            errors.username ? `user-username-${user.id}-error` : undefined
          }
        />
        <FieldError id={`user-username-${user.id}-error`}>
          {errors.username?.message}
        </FieldError>
      </Field>

      <Field data-invalid={!!errors.fullName}>
        <FieldLabel htmlFor={`user-full-name-${user.id}`}>
          Nombre completo
        </FieldLabel>
        <Input
          {...register('fullName')}
          id={`user-full-name-${user.id}`}
          autoComplete="name"
          disabled={updateMutation.isPending}
          aria-invalid={!!errors.fullName}
          aria-describedby={
            errors.fullName ? `user-full-name-${user.id}-error` : undefined
          }
        />
        <FieldError id={`user-full-name-${user.id}-error`}>
          {errors.fullName?.message}
        </FieldError>
      </Field>
    </FormDialog>
  )
}
