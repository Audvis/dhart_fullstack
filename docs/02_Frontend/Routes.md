# Frontend Routes

## Scope

Mapa de rutas App Router bajo `dhart_next/app`.

## Public routes

- `/`
  - home principal
- `/shop`
  - tienda principal
  - usa `HomeShopScreen`
- `/product/:id`
  - detalle de producto WooCommerce
- `/shop/cart`
  - carrito
- `/shop/checkout`
  - checkout
  - usa `CheckoutScreen`
- `/shop/order-confirmation/:id`
  - confirmacion de orden
  - usa `OrderConfirmationScreen`
- `/blog`
  - listado de posts
- `/blog/:slug`
  - detalle de post
- `/contact`
  - pagina de contacto CMS/estatica
- `/entertainment`
  - acceso a experiencias de juegos/lecturas
- `/games`
  - listado de juegos
  - usa `GamesScreen`
- `/games/:slug`
  - partida o flujo de juego por slug
  - usa `GamePlayScreen`
- `/readings`
  - listado de tipos de lectura
  - usa `ReadingsScreen`
- `/readings/:slug`
  - detalle y ejecucion de lectura
  - usa `ReadingDetailScreen`
- `/rewards`
  - catalogo de canje
  - usa `RewardsScreen`
- `/wallet`
  - billetera y compras de creditos
  - usa `WalletScreen`
- `/:slug`
  - pagina dinamica CMS desde WordPress

## Auth routes

- `/auth`
  - hub o landing auth
- `/auth/login`
  - login
- `/auth/register`
  - registro
- `/profile`
  - perfil de usuario autenticado

## User account routes

- `/shop/orders`
  - historial de pedidos
  - usa `OrderHistoryScreen`

## Admin routes

- `/admin`
  - entry point admin
- `/admin/dashboard`
  - dashboard de gestion
- `/admin/stores`
  - CRUD de tiendas
- `/admin/inventory`
  - stock y envios
- `/admin/sales`
  - ventas en tienda
- `/admin/expenses`
  - gastos
- `/admin/income`
  - ingresos

## Route groups observados

### CMS and content

- blog y paginas dinamicas dependen de WordPress

### Commerce

- tienda, producto, carrito, checkout y ordenes dependen de WooCommerce + stores cliente

### Experience layer

- games, readings, rewards y wallet dependen del backend Flask via BFF autenticado

### Admin

- depende del BFF `/api/admin/*`
- protegido por `middleware.ts` y `useAdminAuth()`
