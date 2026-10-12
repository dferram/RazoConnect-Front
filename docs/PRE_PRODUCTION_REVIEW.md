# Revisión previa a producción

Fecha: 2026-10-11 (America/Mexico_City).

**Estado: no aprobar todavía el lanzamiento.** La limpieza estructural no resuelve
los fallos funcionales, la cobertura insuficiente ni todas las dependencias vulnerables.

## Alcance y cambios

Se inventariaron los archivos versionados, imports y dependencias; se comprobó la
sintaxis de todo el JavaScript y se revisaron arranque, middleware, autenticación,
Redis, conexiones, workflows y empaquetado. Se comparó la suite del HEAD anterior
con la del árbol modificado usando Node.js 22.23.3 y las mismas dependencias
actualizadas, para aislar regresiones del código. No se ejecutaron operaciones
contra servicios ni bases de datos de producción. Esto no equivale a una auditoría
manual exhaustiva de cada endpoint o a una certificación de seguridad.

Cambios realizados:

- Eliminados `cleanup-artifacts.yml`, el CI duplicado `ci-fixed.yml`, comandos npm
  con destinos inexistentes y las dependencias sin uso `@octokit/rest` y
  `multer-storage-cloudinary`. El adaptador Cloudinary propio permanece activo.
- Eliminados configuración local `.azure`, placeholders `.gitkeep`, scripts
  manuales de pruebas mezclados con servicios/utilidades, el debug visual de inicio
  y el router duplicado `middlewares/notificaciones.js`.
- Retirados 12 módulos sin referencias en código, pruebas o documentación:
  `cxcExportController`, `checkClienteCredit`, `checkCreditAccess`,
  `tokenRefreshMiddleware`, `InventoryAllocationService`, `cloudinaryHelper`,
  `imageColorHelper`, `pedidoValidator`, `remisionSecuencialIntegration`,
  `tenantVerifier`, `transactionHelpers` y `urlHelper`. No se encontraron cargadores
  dinámicos en las capas del servidor. El historial Git conserva estos módulos.
- `middlewares/` concentra los middleware; almacén y finanzas usan la nueva ruta.
- `app.js` compone Express y `index.js` administra arranque y cierre. Importar la
  aplicación en tests ya no registra manejadores de SIGTERM/SIGINT.
- Los health checks se definen una sola vez, en `routes/health.js`. Las consultas
  de salud y conexión usan `pool.query`, que libera el cliente también al fallar.
- Corregidos imports de `estadosHelper`, del servicio de solicitudes de cambio y
  de auditoría de variantes. `JWT_REFRESH_SECRET` se valida como variable crítica.
- Redis verifica certificados TLS. La caché de revocación guarda solo resultados
  positivos para no ocultar un logout realizado desde otra instancia.
- CI comparte una sola definición de chequeos con Azure. Ya no repite tres veces
  las pruebas ni configura un PostgreSQL sin esquema para una suite que usa mocks.
  El despliegue requiere que pasen tests y cobertura; no se redujeron umbrales.
- El artefacto Azure incluye `app.js`, `cron/`, `icon/` y `developer_panel/`, que
  son necesarios en ejecución. Docker conserva también el panel.
- `.nvmrc`, `engines`, `.editorconfig`, `.env.example`, setup con `npm ci` y
  `npm run check` establecen un entorno reproducible y controles estructurales.
- `cleanup:local` solo elimina cachés del proyecto y cobertura. Se probó desde
  otro directorio: conserva Git, credenciales, uploads, backups, temporales y logs.

Las carpetas `.agents` y `.codex` vistas en el sandbox estaban vacías y no estaban
versionadas; no existen en la vista del host al intentar retirarlas. Son entradas
del entorno, no archivos del repositorio. Quedan excluidas de Git y Docker junto
con otras herramientas de IA y cachés. No se eliminó Redis ni las cachés funcionales.

## Validación

- Chequeo estructural: 449 archivos JavaScript; sintaxis, imports relativos del
  servidor y destinos de scripts npm correctos. No sustituye un linter semántico.
- Ambos workflows se pudieron parsear como YAML; los 17 elementos del paquete
  de despliegue existen. No se realizó un despliegue ni un build de Docker.
- Suite anterior: 67 suites y 1170 pruebas aprobadas; 7 suites fallidas y 18
  pruebas fallidas. Hay 4 suites omitidas, 83 pruebas omitidas y 4 pendientes.
- Suite tras cambios: 70 suites y 1183 pruebas aprobadas; las mismas 7 suites
  y 18 pruebas fallidas, sin fallos nuevos. Las 13 pruebas añadidas pasan y
  comprueban salud, secreto de refresh, TLS y revocación distribuida.
- Cobertura final: 13.06% de líneas y 7.13% de ramas; los umbrales de
  Jest no se cumplen. Este resultado bloquea el CI y el despliegue.
- `npm ci` completó con el lockfile actualizado. El runtime de validación fue
  Node.js 22.23.3; el Node.js 26 preinstalado no se utilizó para los resultados finales.
- Las integraciones de PostgreSQL, Redis, Cloudinary, SMTP y pagos están simuladas
  en la suite general. Falta comprobarlas con recursos de staging y datos aislados.

## Bloqueos antes del lanzamiento

### 1. Dependencias vulnerables

`npm audit --omit=dev` pasó de 22 avisos (4 críticos, 10 altos, 7 moderados y 1 bajo)
a 11 (2 críticos, 3 altos y 6 moderados) tras retirar dependencias sin uso y ejecutar
actualizaciones compatibles con los rangos existentes. Los avisos cuentan paquetes,
no vulnerabilidades independientes ni explotabilidad confirmada.

- Críticos: `form-data` y `request`, transitivos del SDK antiguo de Mercado Pago.
- Altos: `cloudinary`, `nodemailer`, `sharp`.
- Moderados: `mercadopago`, `request-etag`, `qs`, `tough-cookie`, `uuid`, `exceljs`.

Las correcciones restantes requieren revisar migraciones de SDK/API y probar
subida/procesamiento de imágenes, correo, exportaciones y pagos. No ejecutar
`npm audit fix --force` como sustituto de esas migraciones. El informe se puede
reproducir con `npm run security:audit -- --omit=dev`; los avisos cambian con el tiempo.

### 2. Suite fallida y pruebas que no representan el runtime

Fallos preexistentes identificados:

- `agentesController`, flujo finanzas/almacén y pedidos prioritarios: las peticiones
  reciben redirecciones del tenant guard en lugar de alcanzar los contratos API
  esperados. Revisar fixtures de dominio/tenant y verificar autorización real.
- `OrderStateEngine`: tres expectativas discrepan con los estados calculados.
  Confirmar el contrato de surtido/facturación antes de cambiar reglas financieras.
- Pruebas PDF: referencias a `controllers/pdfController.js`, que ya no existe.
  Deben probar los controladores actuales en `controllers/pdf/`.
- `fifo_refactoring`: compara strings de implementación que ya cambiaron.
  Sustituir esas verificaciones por comportamiento observable y datos controlados.

La cobertura está muy por debajo de los umbrales existentes. Varias pruebas de
"aislamiento" validan SQL definido dentro del propio test, no consultas ejecutadas
por la aplicación. Las suites de Redis anteriores están omitidas. Los dos archivos
`tests/integration/*.spec.js` no entran en el patrón actual de Jest y presuponen
registros reales; requieren fixtures y configuración explícitos antes de activarse.
No se desactivaron pruebas fallidas ni se debilitaron aserciones para obtener verde.

### 3. Identificadores fuera de alcance en controladores

El análisis AST detectó las siguientes referencias sin declaración en su ámbito.
Pueden provocar `ReferenceError` cuando se ejecuten esas ramas; no constituyen una
prueba de que todos esos caminos sean alcanzables desde una ruta pública.

| Archivo en `controllers/` | Identificadores |
| --- | --- |
| `carritoController.js` | `cantidadFinal`, `split` |
| `changeRequestController.js` | `tenant_id` |
| `imagenesProductoController.js` | `req` dentro de un helper |
| `mercadoPagoController.js` | `tenant_id` |
| `notificacionesController.js` | `req` dentro de helpers |
| `pedidosAdminController.js` | `adminClienteId` |
| `pedidosController.js` | `varianteId` |
| `reglasEmpaqueController.js` | `req` dentro de un helper |
| `remisionesController.js` | `pedidoId`, `clienteEmail` |
| `variantesAdminController.js` | `req`, `tenant_id`, `crearNotificacionServicio` |

Corregir pasando contexto explícito y añadiendo pruebas del camino afectado.
No resolver variables de tenant con valores constantes ni modificar montos o stock
sin confirmar su contrato. Incorporar lint semántico (`no-undef`, entre otras reglas)
como control obligatorio una vez resuelta esta deuda.

### 4. Aislamiento y seguridad que requieren validación funcional

- Hay numerosos fallbacks `tenant_id || 1` en CxC, auditoría y otros controladores.
  `utils/estadosHelper.js:getAdminIdFromContext` devuelve admin 1 cuando no hay
  contexto suficiente. Reemplazarlos por rechazo explícito requiere cubrir cada
  consumidor con pruebas de aislamiento entre tenants y administradores.
- Redis sigue devolviendo resultados permisivos ante algunos errores de conexión.
  Definir y probar la política de disponibilidad para refresh, blacklist y límites.
- La CSP todavía permite `unsafe-inline` y el frontend usa `innerHTML` con datos
  dinámicos. Los comentarios ahora reflejan esa realidad; falta revisar escape y
  migrar scripts/handlers inline con pruebas de navegador.
- El fallback de archivos en `app.js` construye rutas desde `req.path` y el tema.
  Añadir pruebas de traversal y confinamiento al directorio del tenant.
- Validar certificados reales de Redis, cookies/proxy y aislamiento de dominios
  en staging antes del despliegue. Los tests TLS actuales verifican configuración,
  no una conexión remota.

## Convenciones de mantenimiento

1. Conservar nombres públicos de rutas y contratos durante refactors. Mover módulos
   con todos sus imports, documentación y pruebas en el mismo cambio.
2. Mantener controladores como adaptación HTTP; reglas de negocio en servicios.
   Pasar tenant/admin y transacción explícitamente; no depender de variables globales.
3. Parametrizar valores SQL y aplicar filtros tenant/admin. Liberar clientes en
   `finally` cuando se use `pool.connect`; usar `pool.query` para consultas aisladas.
4. No almacenar secretos, uploads, cachés, logs ni configuración local en Git.
   No incluir herramientas de IA ni pruebas manuales en artefactos de producción.
5. Instalar con `npm ci` y revisar el lockfile. Las migraciones mayores de SDK deben
   incluir validación de las integraciones afectadas.
6. Probar comportamiento real: autorización, aislamiento, rollback y concurrencia.
   No sustituir estos tests por búsquedas de strings ni respuestas 500 aceptadas.
7. Mantener los módulos inactivos documentados en
   [INTERNAL_OR_INACTIVE_MODULES.md](INTERNAL_OR_INACTIVE_MODULES.md). Su activación
   requiere validar rutas y permisos; no confundirlos con archivos generados.
