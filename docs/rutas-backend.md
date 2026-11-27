# Rutas del backend de Heroínas y Héroes Paisanos

La URL local predeterminada es `http://localhost:3000`. Las rutas de la API usan el prefijo `/api`.

- **Acceso.** Las rutas marcadas como públicas se pueden llamar sin sesión. Las demás requieren la cookie devuelta por `POST /api/auth/login`. El nombre predeterminado es `paisanos_session` y se puede cambiar con `SESSION_COOKIE_NAME`. Todas las cuentas autenticadas tienen los mismos permisos.
- **Frontend.** Usa `credentials: 'include'` en `fetch` y configura `FRONTEND_ORIGIN` con el origen del frontend.
- **Identificadores y fechas.** `:id` y los filtros de identificador usan UUID v7. Las fechas operativas usan `YYYY-MM-DD`. Los campos de fecha y hora de las respuestas usan ISO 8601.
- **Cuerpos.** Envía JSON cuando la ruta indica un cuerpo. En las ediciones parciales manda al menos un campo permitido. Un campo omitido conserva su valor y `null` se admite únicamente donde se indica.
- **Paginación.** Los listados que devuelven `PaginatedResponse<T>` aceptan `page` (de 1 a 1 000 000, predeterminado 1) y `limit` (de 1 a 100, predeterminado 25). La respuesta contiene `items`, `total`, `page` y `limit`.

Los [contratos de respuesta de TypeScript](../packages/shared/src/index.ts) están disponibles en `@hhpaisanos/shared`.

## Estado y documentación

| Método | Ruta | Acceso | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Público | `200` con `status: "ok"`, `service: "HH Paisanos Panel Backend"`, `version` y `timestamp`. |
| `GET` | `/docs` | Público fuera de producción | Interfaz de Swagger. |
| `GET` | `/docs-json` | Público fuera de producción | Especificación OpenAPI en JSON. |
| `GET` | `/docs-yaml` | Público fuera de producción | Especificación OpenAPI en YAML. |

## Autenticación

| Método | Ruta | Acceso | Cuerpo | Respuesta |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Público | `username`, `password` | `200 AuthenticatedUserResponse` y encabezado `Set-Cookie`. |
| `GET` | `/api/auth/me` | Sesión | — | `200 AuthenticatedUserResponse` con `id`, `username` y `fullName`. |
| `POST` | `/api/auth/logout` | Sesión | — | `204`. Revoca la sesión actual y limpia la cookie. |
| `POST` | `/api/auth/logout-all` | Sesión | — | `204`. Revoca todas las sesiones de la cuenta y limpia la cookie. |
| `POST` | `/api/auth/change-password` | Sesión | `currentPassword`, `newPassword` | `204`. Cambia la contraseña, revoca todas las sesiones de la cuenta y limpia la cookie. |

`username` admite de 3 a 50 caracteres, con letras minúsculas, números, puntos, guiones y guiones bajos tras la normalización. El inicio de sesión acepta contraseñas de 8 a 128 caracteres. `currentPassword` admite de 1 a 128 caracteres. `newPassword` debe tener de 15 a 128 caracteres y ser distinta de la actual.

## Sesiones

| Método | Ruta | Respuesta |
| --- | --- | --- |
| `GET` | `/api/sessions` | `200 SessionResponse[]` con las sesiones propias. `isCurrent` identifica la sesión actual. |
| `DELETE` | `/api/sessions/:id` | `204`. Revoca una sesión propia y limpia la cookie si corresponde a la sesión actual. |

## Usuarios

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/users` | Consulta con `page`, `limit`, `isActive` y `search`. | `200 PaginatedResponse<UserResponse>` |
| `GET` | `/api/users/:id` | — | `200 UserResponse` |
| `POST` | `/api/users` | `username`, `fullName`, `password`. | `201 UserResponse` |
| `PATCH` | `/api/users/:id` | `username` y/o `fullName`. | `200 UserResponse` |
| `PATCH` | `/api/users/:id/status` | `isActive` booleano. | `200 UserResponse` |
| `PATCH` | `/api/users/:id/password` | `password`. | `200 UserResponse` |

`fullName` admite de 3 a 150 caracteres y las contraseñas nuevas de 15 a 128. El filtro `search` busca por nombre o nombre de usuario y admite hasta 150 caracteres. Desactivar una cuenta o restablecer su contraseña revoca sus sesiones. La última cuenta activa debe permanecer habilitada.

## Auditoría

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/audit` | Consulta con `page`, `limit`, `action`, `entityType`, `entityId`, `userId`, `sessionId`, `createdFrom` y `createdTo`. | `200 PaginatedResponse<AuditLogResponse>` |
| `GET` | `/api/audit/:id` | — | `200 AuditLogResponse` |

Para `createdFrom` y `createdTo` usa una fecha y hora ISO 8601, por ejemplo `2026-12-01T00:00:00Z`. Los límites del intervalo son inclusivos.

| Filtro | Valores |
| --- | --- |
| `entityType` | `AUTH`, `USER`, `SESSION`, `OPERATION`, `ATTENTION_MODULE`, `OBSERVER`, `OBSERVER_ASSIGNMENT`, `ATTENTION_CONCEPT`, `ATTENTION_REPORT` |
| `action` de acceso | `LOGIN`, `LOGIN_FAILED`, `LOGOUT`, `LOGOUT_ALL`, `PASSWORD_CHANGED`, `SESSION_REVOKED` |
| `action` de usuarios | `USER_CREATED`, `USER_UPDATED`, `USER_ACTIVATED`, `USER_DEACTIVATED` |
| `action` de operativos | `OPERATION_CREATED`, `OPERATION_UPDATED`, `OPERATION_OPENED`, `OPERATION_CLOSED` |
| `action` de catálogos y asignaciones | `MODULE_CREATED`, `MODULE_UPDATED`, `OBSERVER_CREATED`, `OBSERVER_UPDATED`, `ASSIGNMENT_CREATED`, `ASSIGNMENT_UPDATED`, `CONCEPT_CREATED`, `CONCEPT_UPDATED` |
| `action` de reportes | `REPORT_CREATED`, `REPORT_UPDATED`, `REPORT_DELETED` |

## Operativos

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/operations` | Consulta con `page`, `limit`, `status` y `season`. | `200 PaginatedResponse<OperationResponse>` |
| `GET` | `/api/operations/:id` | — | `200 OperationResponse` |
| `POST` | `/api/operations` | `season`, `year`, `startDate`, `endDate`. | `201 OperationResponse` |
| `PATCH` | `/api/operations/:id` | Cualquiera de los campos de creación. | `200 OperationResponse` |
| `PATCH` | `/api/operations/:id/open` | — | `200 OperationResponse` con `status: "active"`. |
| `PATCH` | `/api/operations/:id/close` | — | `200 OperationResponse` con `status: "closed"`. |

`season` admite `easter`, `summer` o `winter`. `year` es un entero de 1 a 9999. La combinación de temporada y año es única y el periodo incluye ambas fechas. El estado inicial es `draft` y la secuencia es `draft` → `active` → `closed`. Al cerrar el operativo, sus datos quedan disponibles para consulta.

## Módulos de atención

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/attention-modules` | Consulta con `page`, `limit` e `isActive`. | `200 PaginatedResponse<AttentionModuleResponse>` |
| `GET` | `/api/attention-modules/:id` | — | `200 AttentionModuleResponse` |
| `POST` | `/api/attention-modules` | `name` y `municipality` obligatorios. `location` e `isActive` opcionales. | `201 AttentionModuleResponse` |
| `PATCH` | `/api/attention-modules/:id` | Cualquiera de los campos de creación. | `200 AttentionModuleResponse` |

`name` y `municipality` admiten hasta 150 caracteres. `location` admite hasta 300 caracteres o `null`. `isActive` es booleano y por defecto es `true` al crear. El nombre es único dentro del municipio.

## Observadores

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/observers` | Consulta con `page`, `limit` e `isActive`. | `200 PaginatedResponse<ObserverResponse>` |
| `GET` | `/api/observers/:id` | — | `200 ObserverResponse` |
| `POST` | `/api/observers` | `firstName` y `paternalLastName` obligatorios. `maternalLastName` e `isActive` opcionales. | `201 ObserverResponse` |
| `PATCH` | `/api/observers/:id` | Cualquiera de los campos de creación. | `200 ObserverResponse` |

Los nombres y apellidos admiten hasta 100 caracteres. `maternalLastName` acepta `null`. `isActive` es booleano y por defecto es `true` al crear.

## Asignaciones de observadores

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/observer-assignments` | Consulta con `page`, `limit`, `observerId`, `operationId` y `moduleId`. | `200 PaginatedResponse<ObserverAssignmentResponse>` |
| `GET` | `/api/observer-assignments/:id` | — | `200 ObserverAssignmentResponse` |
| `POST` | `/api/observer-assignments` | `observerId`, `operationId`, `moduleId` y `startDate` obligatorios. `endDate` opcional. | `201 ObserverAssignmentResponse` |
| `PATCH` | `/api/observer-assignments/:id` | Cualquiera de los campos de creación. | `200 ObserverAssignmentResponse` |

`endDate: null` extiende la asignación hasta el cierre del periodo del operativo. Las fechas deben quedar dentro de ese periodo. Se rechazan traslapes para el mismo observador, operativo y módulo. Una asignación con reportes conserva el observador, el operativo y el módulo asociados. Cualquier cambio de fechas debe conservar el periodo de los reportes existentes.

## Conceptos de atención

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/attention-concepts` | Consulta con `page`, `limit` e `isActive`. | `200 PaginatedResponse<AttentionConceptResponse>` |
| `GET` | `/api/attention-concepts/:id` | — | `200 AttentionConceptResponse` |
| `POST` | `/api/attention-concepts` | `code`, `name` y `displayOrder` obligatorios. `description`, `requiresDescription` e `isActive` opcionales. | `201 AttentionConceptResponse` |
| `PATCH` | `/api/attention-concepts/:id` | Cualquiera de los campos de creación. | `200 AttentionConceptResponse` |

`code` es único y admite hasta 50 caracteres. `name` admite hasta 200 y `description` hasta 500 o `null`. `displayOrder` es un entero de 1 a 2 147 483 647. `requiresDescription` e `isActive` son booleanos, con valores iniciales de `false` y `true`, respectivamente.

## Reportes de atención

| Método | Ruta | Entrada | Respuesta |
| --- | --- | --- | --- |
| `GET` | `/api/attention-reports` | Consulta con `page`, `limit`, `assignmentId`, `operationId`, `observerId`, `moduleId`, `dateFrom` y `dateTo`. | `200 PaginatedResponse<AttentionReportResponse>` |
| `GET` | `/api/attention-reports/:id` | — | `200 AttentionReportResponse` |
| `POST` | `/api/attention-reports` | `assignmentId`, `reportDate` y `details` obligatorios. `notes` opcional. | `201 AttentionReportResponse` |
| `PATCH` | `/api/attention-reports/:id` | Cualquiera de los campos de creación. Si se envía `details`, reemplaza la lista completa. | `200 AttentionReportResponse` |
| `DELETE` | `/api/attention-reports/:id` | — | `204`. La eliminación queda registrada en la bitácora. |

Cada detalle contiene `conceptId` (UUID v7), `quantity` (entero de 1 a 2 147 483 647) y `description` (hasta 1000 caracteres o `null`). Envía la descripción cuando el concepto tiene `requiresDescription: true`. Se admiten hasta 100 detalles con conceptos distintos. Usa `details: []` para un día sin atenciones. `notes` admite hasta 2000 caracteres o `null`.

Se admite un reporte por asignación y fecha, dentro del periodo correspondiente. El operativo debe estar activo para crear, corregir o eliminar reportes.

## Errores comunes

| Código | Significado |
| --- | --- |
| `400` | Parámetros inválidos, campos desconocidos o datos que no cumplen las reglas de validación. |
| `401` | Credenciales incorrectas o sesión ausente, vencida o revocada. |
| `403` | Origen de la solicitud no permitido por la protección de origen. |
| `404` | Recurso o referencia inexistente. |
| `409` | Conflicto con un registro existente o con el estado actual del recurso. |
| `429` | Límite de solicitudes superado. |
