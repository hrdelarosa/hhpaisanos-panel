import { Link, Redirect, Route, Switch } from 'wouter'
import { HomePage } from '@/app/home-page'
import { AccountPage } from '@/modules/auth'
import { AuditPage } from '@/modules/audit'
import { UsersPage } from '@/modules/users'
import { ManagementPage, operationsConfig, modulesConfig, conceptsConfig, observersConfig, assignmentsConfig, reportsConfig } from '@/modules/management'
import { LoginRoute } from './login-route'
import { ProtectedRoute } from './protected-route'
import { routes } from './routes'

export function AppRouter() {
  return (
    <Switch>
      <Route path={routes.auth.login} component={LoginRoute} />
      <Route>
        <ProtectedRoute>
          <Switch>
            <Route path={routes.home} component={HomePage} />
            <Route path={routes.dashboard}>
              <Redirect to={routes.home} replace />
            </Route>
            <Route path={routes.account} component={AccountPage} />
            <Route path={routes.users.root} component={UsersPage} />
            <Route path={routes.operations}><ManagementPage config={operationsConfig} /></Route>
            <Route path={routes.attentionModules}><ManagementPage config={modulesConfig} /></Route>
            <Route path={routes.attentionConcepts}><ManagementPage config={conceptsConfig} /></Route>
            <Route path={routes.observers}><ManagementPage config={observersConfig} /></Route>
            <Route path={routes.observerAssignments}><ManagementPage config={assignmentsConfig} /></Route>
            <Route path={routes.attentionReports}><ManagementPage config={reportsConfig} /></Route>
            <Route path={routes.auditDetailPattern}>
              {({ id }) => (
                <Redirect
                  to={`${routes.audit}?details=${encodeURIComponent(id)}`}
                  replace
                />
              )}
            </Route>
            <Route path={routes.audit} component={AuditPage} />
            <Route>
              <h1 className="text-3xl font-semibold">Página no encontrada</h1>
              <Link
                href={routes.home}
                className="font-medium text-primary underline"
              >
                Volver al inicio
              </Link>
            </Route>
          </Switch>
        </ProtectedRoute>
      </Route>
    </Switch>
  )
}
