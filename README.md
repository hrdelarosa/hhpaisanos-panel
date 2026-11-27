# HH Paisanos Panel

Monorepo con pnpm. El backend de NestJS está en `apps/backend`. El workspace detecta aplicaciones en `apps/*` y paquetes compartidos en `packages/*`.

El paquete `@hhpaisanos/shared` vive en `packages/shared` y exporta los contratos de respuesta de autenticación y sesiones. Cuando se agregue el frontend, puede declarar el mismo paquete como dependencia con `"@hhpaisanos/shared": "workspace:*"`.

## Desarrollo

Usa Node.js 24 y pnpm 12.21.0. Desde la raíz, instala las dependencias y copia `apps/backend/.env.example` a `apps/backend/.env` si todavía no tienes ese archivo.

```sh
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm dev:backend
```

La configuración de ejemplo usa una base local en `apps/backend/local.db`. Si configuras una base remota, define también `DATABASE_AUTH_TOKEN`.

## Verificación y arranque

```sh
pnpm build
pnpm test:e2e
pnpm --filter backend start:prod
```

Puedes ejecutar los demás scripts del backend desde la raíz con `pnpm --filter backend <script>`.
