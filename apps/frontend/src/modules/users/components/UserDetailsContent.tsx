import type { UserResponse } from '@hhpaisanos/shared'
import { formatDate } from '@/lib/formatters'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function UserDetailsContent({ details }: { details: UserResponse }) {
  return (
    <Card>
      <CardHeader><CardTitle>Información de la cuenta</CardTitle></CardHeader>
      <CardContent>
        <dl className="grid gap-4 text-sm">
          <div><dt className="text-muted-foreground">Nombre completo</dt><dd className="font-medium">{details.fullName}</dd></div>
          <div><dt className="text-muted-foreground">Nombre de usuario</dt><dd className="font-medium">@{details.username}</dd></div>
          <div><dt className="text-muted-foreground">Creado el</dt><dd className="font-medium">{formatDate(details.createdAt)}</dd></div>
          <div><dt className="text-muted-foreground">Último acceso</dt><dd className="font-medium">{details.lastLoginAt ? formatDate(details.lastLoginAt) : 'Nunca ha iniciado sesión'}</dd></div>
        </dl>
      </CardContent>
    </Card>
  )
}
