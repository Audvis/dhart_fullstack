# DHART 11:11 - Frontend Overview

## Descripcion general

Aplicacion frontend construida con **Next.js 14** y App Router para la plataforma e-commerce DHART 11:11.

Integra:

- WooCommerce para productos, categorias, clientes y ordenes.
- WordPress para blog y paginas de contenido.
- Backend Flask para economia, juegos, lecturas IA, creditos y recompensas.

## Estructura principal

```text
dhart_next/
  app/
    api/          # API Routes / BFF
    auth/         # Login y registro
    blog/         # Blog WordPress
    contact/      # Contacto
    games/        # Juegos
    product/      # Detalle de producto
    profile/      # Perfil de usuario
    readings/     # Lecturas IA
    rewards/      # Recompensas
    shop/         # Tienda, carrito, checkout y ordenes
    wallet/       # Billetera
  src/
    lib/          # Auth, JWT, WooCommerce, seguridad
    modules/      # Features por dominio
    shared/ui/    # Componentes reutilizables
    types/        # Tipos globales
```

## API Routes

Autenticacion:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

Commerce y contenido:

- `GET /api/products`
- `GET /api/products/[id]`
- `GET /api/products/random`
- `GET /api/categories`
- `GET|POST /api/orders`
- `GET /api/orders/[id]`
- `GET /api/posts`
- `GET /api/posts/[slug]`

Proxy autenticado a Flask:

- `/api/user/[...path]`

## Seguridad

- El middleware valida `Origin` en metodos mutantes.
- Los tokens de sesion se guardan en cookies HttpOnly.
- Las rutas BFF ocultan claves privadas de WooCommerce y Flask.
- Los endpoints de login y registro aplican rate limit.

## Cache

- Productos: cache corto.
- Categorias: cache medio.
- Posts: cache medio.
- Autenticacion y rutas autenticadas: sin cache.
