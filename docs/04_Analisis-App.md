# Analisis de la app DHART 11:11

## Alcance

Este documento resume la estructura real observada en el codigo del monorepo. Sirve como mapa rapido para ubicar pantallas, APIs, modulos de negocio, dependencias externas y riesgos de mantenimiento.

## Vista general

DHART 11:11 es un monorepo fullstack con dos aplicaciones:

- `dhart_next/`: frontend Next.js 14 con App Router, TypeScript, Tailwind, Zustand y TanStack Query.
- `dhart_back/`: API Flask 3 modular con SQLAlchemy, Flask-Migrate y autenticacion por `X-API-Key`.

El frontend actua tambien como BFF. Las pantallas consumen rutas internas `dhart_next/app/api/*`; esas rutas ocultan credenciales de WooCommerce, validan autenticacion y reenvian algunas operaciones al backend Flask.

## Flujo de arquitectura

```text
Usuario
  -> Next.js App Router
  -> Servicios/hooks frontend
  -> Rutas BFF /api/*
     -> WordPress REST/custom login
     -> WooCommerce REST API
     -> Flask API /api/*
        -> SQLAlchemy DB
        -> Groq para lecturas IA
```

## Frontend

### Rutas de pagina

Rutas publicas y de contenido:

- `/`: home.
- `/shop`: tienda.
- `/product/[id]`: detalle de producto WooCommerce.
- `/shop/cart`: carrito.
- `/shop/checkout`: checkout.
- `/shop/order-confirmation/[id]`: confirmacion de orden.
- `/blog`: listado de posts WordPress.
- `/blog/[slug]`: detalle de post.
- `/contact`: pagina de contacto.
- `/entertainment`: acceso a experiencias.
- `/games` y `/games/[slug]`: juegos.
- `/readings` y `/readings/[slug]`: lecturas IA.
- `/rewards`: catalogo de recompensas.
- `/wallet`: billetera.
- `/[slug]`: pagina dinamica WordPress.

Rutas de cuenta:

- `/auth`, `/auth/login`, `/auth/register`.
- `/profile`.
- `/shop/orders`.

### BFF/API interna Next.js

Rutas hacia WooCommerce y WordPress:

- `/api/products`, `/api/products/[id]`, `/api/products/random`.
- `/api/categories`.
- `/api/orders`, `/api/orders/[id]`.
- `/api/posts`, `/api/posts/[slug]`.
- `/api/auth/login`, `/api/auth/register`, `/api/auth/me`, `/api/auth/profile`, `/api/auth/refresh`, `/api/auth/logout`.

Rutas hacia Flask:

- `/api/user/[...path]`: proxy autenticado para usuario. Inyecta `X-API-Key` y `X-WP-User-Id`.

### Estado cliente

- `authStore`: usuario actual, login, registro, refresh silencioso, logout y perfil.
- `cartStore`: carrito persistido en `localStorage` con clave `dhart-cart-storage`.
- `checkoutStore`: estado de checkout.
- `economyStore`: billetera de puntos y creditos.

### Autenticacion frontend

El login valida contra `NEXT_PUBLIC_WORDPRESS_URL/wp-json/custom/v1/login`. Si es correcto, Next.js firma JWTs con `jose`:

- `dhart_access_token`: cookie HttpOnly para access token.
- `dhart_refresh_token`: cookie HttpOnly limitada a `/api/auth`.

El middleware protege operaciones con CSRF basico por `Origin`.

## Backend Flask

### App factory

`dhart_back/app/__init__.py` crea la app, configura CORS, inicializa `db` y `migrate`, registra blueprints y carga modelos. Actualmente ejecuta `db.create_all()` en el arranque.

### Blueprints registrados

- `/api/economy`: billetera, puntos y creditos.
- `/api/games`: juegos y sesiones.
- `/api/readings`: tipos de lectura y sesiones IA.
- `/api/credits`: paquetes, compra, webhook e historial de creditos.
- `/api/redemptions`: catalogo y canjes.

### Modulos de negocio

`economy`:

- Modelos: `UserWallet`, `PointTransaction`, `CreditTransaction`, `CreditPurchase`, `PointRedemption`.
- Billetera por `wp_user_id`, historial de puntos/creditos, compras de creditos y canje de puntos.
- Webhook WooCommerce para completar compras de creditos.

`games`:

- Modelos: `Game`, `GameSession`.
- Lista juegos activos, crea sesiones, completa sesiones y acredita recompensas.

`readings`:

- Modelos: `ReadingType`, `ReadingSession`.
- Consume creditos o prueba gratis, llama a Groq/Llama y guarda resultado de lectura.

`shared`:

- `require_api_key`: valida header `X-API-Key`.
- `require_user`: extrae `X-WP-User-Id`.
- helpers de errores y paginacion.

## Variables de entorno

Frontend:

- `NEXT_PUBLIC_WOOCOMMERCE_URL`
- `WOOCOMMERCE_CONSUMER_KEY`
- `WOOCOMMERCE_CONSUMER_SECRET`
- `NEXT_PUBLIC_WORDPRESS_URL`
- `FLASK_API_URL`
- `FLASK_API_KEY`
- `JWT_SECRET`
- `JWT_ACCESS_TTL`
- `JWT_REFRESH_TTL`
- `NEXT_PUBLIC_GA4_ID`
- `NEXT_PUBLIC_CLARITY_ID`

Backend:

- `FLASK_API_KEY`
- `DATABASE_URL`
- `WOOCOMMERCE_URL`
- `WOOCOMMERCE_CONSUMER_KEY`
- `WOOCOMMERCE_CONSUMER_SECRET`
- `WOOCOMMERCE_WEBHOOK_SECRET`
- `CORS_ORIGINS`
- `GROQ_API_KEY`
- `FLASK_ENV`

## Comandos operativos

Frontend:

```powershell
cd dhart_next
npm install
npm run dev
npm run build
npm run lint
```

Backend:

```powershell
cd dhart_back
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python run.py
flask db migrate -m "descripcion"
flask db upgrade
```

Raiz:

```powershell
.\start.ps1
```

## Observaciones de mantenimiento

- No se encontraron tests configurados; la verificacion directa disponible es lint/build en frontend y arranque/migraciones en backend.
- La documentacion existente en `docs/00_Home.md` y algunos archivos muestran caracteres corruptos por encoding. Conviene normalizar a UTF-8 en una tarea separada.
- `db.create_all()` en el app factory puede ser util en desarrollo, pero en produccion conviene depender de migraciones para evitar cambios implicitos de esquema.
- La seguridad depende de que `JWT_SECRET`, `FLASK_API_KEY` y secretos WooCommerce/Groq esten configurados fuera del cliente y sean distintos a los valores de ejemplo.

## Proximos documentos recomendados

- Contrato API detallado por endpoint con payloads reales.
- Diagrama ER de modelos Flask.
- Guia de despliegue por ambiente.
- Runbook de incidentes para login, checkout, webhooks y lecturas IA.
