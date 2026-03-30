# Frontend BFF

## Scope

Esta nota documenta la capa BFF de `dhart_next/app/api/*`.

Funcion del BFF:

- esconder secretos server-side
- normalizar autenticacion
- validar parametros basicos
- actuar como proxy hacia WooCommerce, WordPress o Flask

## Mapa general

### Auth local

Rutas:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `POST /api/auth/logout`

Destino:

- WordPress / WooCommerce para login, registro y perfil
- JWT local para `refresh` y `me`

Reglas relevantes:

- `login` aplica rate limit por IP
- `register` aplica rate limit por IP
- `refresh` depende de cookie `dhart_refresh_token`
- `logout` solo limpia cookie

## Commerce and content BFF

### WooCommerce storefront

- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/products/random`
- `GET /api/categories`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`

Destino:

- WooCommerce REST API

Validaciones principales:

- ids numericos positivos en productos y ordenes
- validacion basica de email y cantidades al crear orden
- sanitizacion y validacion de query params en productos y categorias

### WordPress content

- `GET /api/posts`
- `GET /api/posts/:slug`

Destino:

- WordPress REST API

Validaciones principales:

- slug alfanumerico con guiones
- sanitizacion y validacion de filtros en query

## User proxy

### Catch-all autenticado

Ruta:

- `GET /api/user/:path*`
- `POST /api/user/:path*`
- `PUT /api/user/:path*`
- `DELETE /api/user/:path*`

Destino:

- Flask `/api/:path*`

Headers agregados por Next:

```json
{
  "X-API-Key": "server-side-secret",
  "X-WP-User-Id": "123"
}
```

Resolucion de identidad:

- JWT local si el token empieza por `eyJ`
- credenciales Base64 legacy validando contra WordPress si no es JWT

Validaciones principales:

- segmentos de path solo con `[a-zA-Z0-9_-]`
- body maximo de 1 MB en metodos mutantes
- reenvio manual si Flask responde redirect por trailing slash

Subrutas funcionales que hoy pasan por aqui:

- `/api/user/economy/*`
- `/api/user/credits/*`
- `/api/user/redemptions/*`
- `/api/user/games/*`
- `/api/user/readings/*`

## Admin BFF

### Dashboard proxy

Ruta:

- `GET /api/admin/dashboard/:path*`

Destino:

- Flask `/api/dashboard/:path*`

Headers:

```json
{
  "X-API-Key": "server-side-secret"
}
```

Validaciones:

- segmentos de path validados con regex

### WooCommerce admin proxy

Ruta:

- `GET /api/admin/woocommerce/:path*`

Destino:

- Flask `/api/woocommerce/:path*`

### CRUD admin directos

Rutas:

- `GET|POST /api/admin/stores`
- `GET|PUT|DELETE /api/admin/stores/:id`
- `GET|POST /api/admin/inventory`
- `GET|PUT|DELETE /api/admin/inventory/:id`
- `GET /api/admin/inventory/stock-by-store`
- `GET|POST /api/admin/inventory/shipments`
- `GET|DELETE /api/admin/inventory/shipments/:id`
- `GET|POST /api/admin/sales`
- `GET|PUT|DELETE /api/admin/sales/:id`
- `GET|POST /api/admin/expenses`
- `GET|PUT|DELETE /api/admin/expenses/:id`
- `GET|POST /api/admin/income`
- `GET|PUT|DELETE /api/admin/income/:id`

Destino:

- Flask con prefijos `/api/stores`, `/api/inventory`, `/api/sales`, `/api/expenses`, `/api/income`

Validaciones comunes:

- body maximo de 1 MB en POST y PUT
- `Content-Type: application/json`
- `X-API-Key` inyectado server-side

## Seguridad transversal

- `middleware.ts` protege `/api/admin/*`
- para mutaciones se valida `origin` contra `host`
- `/api/user/*` exige autenticacion y resuelve `wp_user_id`

## Exactitud del contrato

- las rutas auth locales tienen contrato propio del repo
- las rutas user/admin que proxyean Flask heredan el contrato de Flask
- las rutas de WooCommerce y WordPress deben tratarse como proxies a proveedor externo

## Desajuste importante

`POST /api/admin/inventory` ya no proxyea a un destino inexistente. Ahora responde `405` y obliga a usar `POST /api/admin/inventory/shipments`.

Consecuencia:

- la ruta BFF existe, pero su destino real no existe en backend
- el flujo funcional de alta de stock sigue siendo `POST /api/admin/inventory/shipments`

