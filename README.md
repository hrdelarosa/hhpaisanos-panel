# HH Paisanos Panel

Monorepo con pnpm. El backend de NestJS está en `apps/backend`. El workspace detecta aplicaciones en `apps/*` y paquetes compartidos en `packages/*`.

El paquete `@hhpaisanos/shared` vive en `packages/shared` y exporta los contratos de respuesta de la API. Cuando se agregue el frontend, puede declarar el mismo paquete como dependencia con `"@hhpaisanos/shared": "workspace:*"`.

## Desarrollo

Usa Node.js 24 y pnpm 12.21.0. Desde la raíz, instala las dependencias y copia `apps/backend/.env.example` a `apps/backend/.env` si todavía no tienes ese archivo.

```sh
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm dev:backend
```

La configuración de ejemplo usa una base local en `apps/backend/local.db`. Si configuras una base remota, define también `DATABASE_AUTH_TOKEN`.

Para cargar el catálogo inicial ejecuta `pnpm db:seed`. Configura las variables `INITIAL_USER_*` en `apps/backend/.env` y ejecuta `pnpm --filter backend db:provision-user` para crear la primera cuenta.

## API

Swagger está disponible en `/docs` durante el desarrollo. Las rutas de la API usan el prefijo `/api`. Inicia sesión con `POST /api/auth/login` y envía la cookie de sesión en las siguientes solicitudes. Todas las cuentas autenticadas tienen los mismos permisos.

| Recurso | Funciones |
| --- | --- |
| `/users` | Listar, consultar, crear y editar usuarios. Usa `PATCH /users/:id/status` para activar o desactivar y `PATCH /users/:id/password` para restablecer la contraseña. |
| `/audit` | Consultar la bitácora por acción, entidad, usuario, sesión o fecha. |
| `/operations` | Listar, consultar, crear y editar operativos. Usa `PATCH /operations/:id/open` y `PATCH /operations/:id/close` para cambiar de estado. |
| `/attention-modules`, `/observers`, `/attention-concepts` | Listar, consultar, crear, editar y desactivar registros. |
| `/observer-assignments` | Listar, consultar, crear y editar asignaciones por observador, operativo y módulo. |
| `/attention-reports` | Listar, consultar, crear, corregir y eliminar reportes diarios con cantidades por concepto. |

Los listados de estos recursos aceptan `page` y `limit` y devuelven `items`, `total`, `page` y `limit`. Las fechas operativas se envían como `YYYY-MM-DD`.

Un operativo empieza en borrador, admite captura de atenciones cuando está activo y conserva sus datos para consulta al cerrarse. Cada asignación tiene un máximo de un reporte por fecha. Envía `details: []` para registrar un día con cero atenciones.

## Verificación y arranque

```sh
pnpm build
pnpm test:e2e
pnpm --filter backend start:prod
```

Puedes ejecutar los demás scripts del backend desde la raíz con `pnpm --filter backend <script>`.
