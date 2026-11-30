# HH Paisanos Panel

Monorepo con pnpm y Vite+. El backend de NestJS está en `apps/backend` y el frontend de React está en `apps/frontend`.

Ambas aplicaciones consumen los contratos de la API de `@hhpaisanos/shared`, ubicado en `packages/shared`.

## Desarrollo

Usa Node.js 24 y pnpm 12.21.0. Desde la raíz, instala las dependencias con Vite+ y copia `apps/backend/.env.example` a `apps/backend/.env` si todavía no tienes ese archivo.

```sh
vp install --frozen-lockfile
vp run db:migrate
vp run dev
```

El frontend se abre en `http://localhost:5173` y su proxy envía `/api` al backend en `http://localhost:3000`. Usa `vp run dev:frontend` o `vp run dev:backend` para ejecutar cada aplicación por separado.

Si el backend local escucha en otro puerto, define `API_PROXY_TARGET` en `apps/frontend/.env`. Si la API se sirve en otro origen del mismo sitio, define `VITE_API_URL` antes de compilar y ajusta `FRONTEND_ORIGIN` en el backend al origen del frontend.

Para publicar el panel y la API en un solo servicio, consulta la [guía de despliegue en Render con Turso](docs/despliegue-render.md).

La configuración de ejemplo usa una base local en `apps/backend/local.db`. Si configuras una base remota, define también `DATABASE_AUTH_TOKEN`.

Para cargar el catálogo inicial ejecuta `vp run db:seed`. Configura las variables `INITIAL_USER_*` en `apps/backend/.env` y ejecuta `vp run backend#db:provision-user` para crear la primera cuenta.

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
vp run build
vp run frontend#check
vp run frontend#test
vp run test:e2e
vp run backend#start:prod
```

Puedes ejecutar los demás scripts del backend desde la raíz con `vp run backend#<script>`.
