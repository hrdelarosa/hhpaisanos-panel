import type { UserResponse } from '@hhpaisanos/shared'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import PageHeader from '@/components/page-header'
import { StatusBadge } from '@/components/status-badge'
import { PagePagination } from '@/components/page-pagination'
import { formatDate } from '@/lib/formatters'
import UserActions from '../components/UserActions'
import { useUsersPage } from '../hooks/useUsersPage'
import UserCreate from '../components/UserCreate'

export function UsersPage() {
  const {
    usersQuery,
    meta,
    limit,
    pageSizes,
    setPageSize,
    goToPreviousPage,
    goToNextPage,
  } = useUsersPage()
  const columns: DataTableColumn<UserResponse>[] = [
    {
      key: 'fullName',
      header: 'Nombre',
      cellClassName: 'font-medium',
      skeletonClassName: 'w-40',
      render: (user) => user.fullName,
    },
    {
      key: 'username',
      header: 'Usuario',
      skeletonClassName: 'w-28',
      render: (user) => <span className="font-mono">{user.username}</span>,
    },
    {
      key: 'status',
      header: 'Estado',
      skeletonClassName: 'w-16',
      render: (user) => <StatusBadge isActive={user.isActive} />,
    },
    {
      key: 'lastLoginAt',
      header: 'Último acceso',
      skeletonClassName: 'w-28',
      render: (user) =>
        user.lastLoginAt ? formatDate(user.lastLoginAt) : 'Nunca',
    },
  ]

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Usuarios"
          description="Consulta y administra las cuentas de acceso del sistema."
        />

        <UserCreate />
      </div>

      <DataTable
        ariaLabel="Usuarios registrados"
        columns={columns}
        data={usersQuery.data?.items}
        isPending={usersQuery.isPending}
        isError={usersQuery.isError}
        isSuccess={usersQuery.isSuccess}
        onRetry={() => usersQuery.refetch()}
        getRowKey={(user) => user.id}
        emptyMessage="No hay usuarios registrados."
        errorMessage="No fue posible cargar los usuarios."
        skeletonRows={8}
        renderActions={(user) => <UserActions user={user} />}
      />

      <PagePagination
        text="usuarios"
        meta={meta}
        limit={limit}
        pageSizes={pageSizes}
        onValueChange={setPageSize}
        onPreviousClick={goToPreviousPage}
        onNextClick={goToNextPage}
      />
    </>
  )
}
