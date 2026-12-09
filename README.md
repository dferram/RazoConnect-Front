# RazoConnect-Front

Sitio estático (HTML/CSS/JS puro, sin build) del sistema Razo.

El backend vive en **Google Apps Script** (fuente en el repo `Razo`,
carpeta `SistemaPedidos/`). Este front se adapta para consumirlo como API.

## Estructura

```
├── index.html        entry point
├── tienda/           flujo de compra (catálogo, carrito, favoritos)
├── cuenta/           portal del cliente (estado de cuenta, crédito, devoluciones)
├── auth/             login, registro, recuperación de contraseña
├── info/             contenido estático y legal (contacto, FAQ, términos)
├── errores/          páginas de error (40x, 50x, servicio pausado)
├── admin/            administración (pedidos, inventario, finanzas, catálogo)
├── agente/           portal de agentes de venta
├── staff/            notificaciones de staff
├── css/              estilos
├── js/               lógica de pantalla
│   ├── api.js        cliente HTTP principal (apunta a la API)
│   └── shared/       api-client.js, helpers comunes
├── components/       parciales HTML (headers, sidebars, modals)
├── icon/             logos
└── landing_config.json
```

## Desarrollo local

Servir la carpeta como estático (todas las rutas son absolutas desde `/`):

```bash
python3 -m http.server 8080
# o
npx serve .
```

## Pendiente de adaptación

- `js/api.js` y `js/shared/api-client.js` llaman a `/api/*` con JWT;
  hay que repuntarlos al Web App de Apps Script (dispatcher `doPost`).
- Auth: hoy JWT por rol (cliente/admin/agente) → pasa a nombre+clave
  con pase del sistema GAS.
- Pantallas sin equivalente en GAS quedan marcadas hasta que exista
  la función correspondiente (devoluciones, cupones, favoritos,
  comisiones, editor de landing, notificaciones, MercadoPago).
