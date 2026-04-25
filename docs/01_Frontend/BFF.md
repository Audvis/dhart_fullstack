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

## Seguridad transversal

- para mutaciones se valida `origin` contra `host`
- `/api/user/*` exige autenticacion y resuelve `wp_user_id`

## Exactitud del contrato

- las rutas auth locales tienen contrato propio del repo
- las rutas user que proxyean Flask heredan el contrato de Flask
- las rutas de WooCommerce y WordPress deben tratarse como proxies a proveedor externo

