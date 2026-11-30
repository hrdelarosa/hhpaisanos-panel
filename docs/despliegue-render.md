# Despliegue provisional en Render y Turso

Un servicio web gratuito de Render sirve el panel y `/api` desde la misma URL HTTPS. Turso aloja la base libSQL. Render suspende el servicio tras 15 minutos sin tráfico y puede tardar cerca de un minuto en reactivarlo. Los datos permanecen en Turso.

## Crear la base y la primera cuenta

1. Crea una base libSQL en Turso y genera un token para esa base. Copia la URL `libsql://…` y el token.
2. Desde la raíz del monorepo, con las dependencias instaladas, ejecuta lo siguiente en PowerShell. Estas variables se aplican al proceso actual y tienen prioridad sobre `apps/backend/.env`.

   ```powershell
   $env:DATABASE_URL = Read-Host 'URL libSQL de Turso'
   $env:DATABASE_AUTH_TOKEN = Read-Host 'Token de la base' -MaskInput
   $env:INITIAL_USER_USERNAME = Read-Host 'Nombre de usuario inicial'
   $env:INITIAL_USER_FULL_NAME = Read-Host 'Nombre completo'
   $env:INITIAL_USER_PASSWORD = Read-Host 'Contraseña inicial' -MaskInput

   try {
     if ($env:DATABASE_URL -notlike 'libsql://*' -or -not $env:DATABASE_AUTH_TOKEN) {
       throw 'Captura la URL remota de Turso y su token.'
     }

     pnpm --filter '@hhpaisanos/shared' build
     if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación del paquete compartido.' }
     pnpm db:migrate
     if ($LASTEXITCODE -ne 0) { throw 'Fallaron las migraciones.' }
     pnpm db:seed
     if ($LASTEXITCODE -ne 0) { throw 'Falló la carga del catálogo inicial.' }
     pnpm --filter backend db:provision-user
     if ($LASTEXITCODE -ne 0) { throw 'Falló la creación de la primera cuenta.' }
   } finally {
     Remove-Item Env:DATABASE_URL, Env:DATABASE_AUTH_TOKEN, Env:INITIAL_USER_USERNAME, Env:INITIAL_USER_FULL_NAME, Env:INITIAL_USER_PASSWORD -ErrorAction SilentlyContinue
   }
   ```

   Estos pasos inicializan una base nueva. Si el panel ya tiene datos que quieres conservar, planifica su importación antes de empezar a registrar datos en Turso.

## Publicar el servicio

1. En Render, selecciona **New → Blueprint** y vincula el repositorio y la rama con `render.yaml`.
2. Captura `DATABASE_URL` y `DATABASE_AUTH_TOKEN` en Render con los valores de Turso. El servicio obtiene su origen desde `RENDER_EXTERNAL_URL` y el frontend usa `VITE_API_URL=/api`.
3. Espera a que el servicio quede disponible, abre su URL HTTPS e inicia sesión con la primera cuenta. Crea las cuentas restantes desde el módulo de usuarios.

Las siguientes migraciones se ejecutan desde la raíz con `pnpm db:migrate` apuntando a Turso. Ejecuta la migración correspondiente antes de publicar una versión que necesite el nuevo esquema.

[Servicios gratuitos de Render](https://render.com/docs/free) · [Planes de Turso](https://turso.tech/pricing)
