# Frontend UI

## Scope

Esta nota documenta la capa de hooks y pantallas en `dhart_next/src/modules`.

## Auth

### Hooks

- `useRequireAuth(redirectTo)`
  - protege pantallas privadas
  - espera rehidratacion antes de redirigir
- `useRedirectIfAuthenticated(redirectTo)`
  - evita mostrar login/register a usuario autenticado
- `useAuth()`
  - expone estado auth y acciones del store

### Pantallas y componentes relevantes

- `LoginForm`
  - ejecuta login desde store
  - muestra estado de carga mientras auth se resuelve
- `RegisterForm`
  - ejecuta registro y flujo de entrada posterior
- `UserProfile`
  - edicion de perfil conectado a `updateProfile`

## Shop

### Hooks

- `useShop()`
  - carga productos y categorias
  - mantiene filtros de busqueda, categoria, precio y orden
  - combina fetch server-side con filtro cliente para categorias multiples

### Screens

- `HomeShopScreen`
  - usa `useShop()`
  - coordina sidebar de filtros y grilla de productos
- `CheckoutScreen`
  - usa `useCartStore`, `useCheckoutStore`, `useAuthStore`
  - valida formulario, construye payload y crea orden
- `OrderHistoryScreen`
  - usa `useAuthStore`
  - carga pedidos del usuario autenticado
- `OrderConfirmationScreen`
  - consulta una orden por id y muestra resumen final

## Blog and content

### Hooks

- `useBlogPosts(params)`
  - lista posts con cache por parametros
- `useBlogPost(slug)`
  - obtiene un post individual por slug

### Screens / views

- `BlogPageContent`
  - lista y renderiza tarjetas de posts
- `BlogPostDetail`
  - render detallado de contenido blog
- paginas server-side de `app/blog/*`
  - consumen servicios server para metadata y render

## Economy

### Hooks

- `useWallet()`
  - saldo actual de puntos, creditos y lecturas gratis
- `usePointsHistory(params)`
  - historial paginado de puntos
- `useCreditsHistory(params)`
  - historial paginado de creditos

### UI relacionada

- `WalletBadge`
  - acceso resumido a saldo
- `PointsSummary`
  - componente de resumen economico

## Rewards

### Hooks

- `useCreditPackages()`
  - paquetes de compra de creditos
- `usePurchaseCredits()`
  - crea orden de compra de creditos
- `usePurchaseHistory()`
  - historial de compras
- `useRewardsCatalog()`
  - catalogo de productos canjeables
- `useRedeemPoints()`
  - canje de puntos y refresh de wallet
- `useRedemptionHistory()`
  - historial de canjes

### Screens

- `WalletScreen`
  - combina `useWallet`, `usePointsHistory`, `useCreditsHistory`, `useCreditPackages`
  - inicia compra y redirige a checkout externo si aplica
- `RewardsScreen`
  - muestra catalogo y ejecuta canjes de producto

## Readings

### Hooks

- `useReadingTypes()`
  - lista tipos de lectura
- `useRequestReading()`
  - crea lectura y refresca wallet
- `useReadingHistory(params)`
  - historial paginado
- `useReading(sessionId)`
  - sesion individual

### Screens

- `ReadingsScreen`
  - lista tipos disponibles y muestra lecturas gratis restantes
- `ReadingDetailScreen`
  - resuelve tipo por slug
  - envia formulario
  - renderiza resultado o error de creditos insuficientes

## Games

### Hooks

- `useGames()`
  - catalogo de juegos
- `useGame(gameId)`
  - juego individual
- `useStartGame()`
  - inicia sesion de juego
- `useCompleteGame()`
  - completa sesion y refresca wallet/historial
- `useGameHistory(params)`
  - historial de sesiones del usuario

### Screens

- `GamesScreen`
  - lista de juegos disponibles
- `GamePlayScreen`
  - resuelve juego por slug
  - cruza historial para detectar niveles completados
  - inicia/completa sesiones y muestra recompensas

## Admin

### Hooks

- `useAdminAuth()`
  - asegura login y rol administrador
- `useDashboardSummary()`
- `useSalesByStore()`
- `useMonthlyTrend()`
- `useInventoryStatus()`
- `useStores()`, `useStore()`, `useCreateStore()`, `useUpdateStore()`, `useDeleteStore()`
- `useShipments()`, `useCreateShipment()`, `useDeleteShipment()`, `useStockByStore()`, `useInventory()`, `useUpdateInventoryItem()`, `useDeleteInventoryItem()`
- `useSales()`, `useCreateSale()`, `useUpdateSale()`, `useDeleteSale()`
- `useExpenses()`, `useCreateExpense()`, `useUpdateExpense()`, `useDeleteExpense()`
- `useIncomes()`, `useCreateIncome()`, `useUpdateIncome()`, `useDeleteIncome()`

Notas:

- todas las mutaciones invalidan queries relacionadas
- inventario ya no expone alta directa por item; el alta funcional entra por envios

### Screens

- `DashboardScreen`
  - consume resumen, ventas por tienda, tendencia mensual y alertas de stock
- `StoresScreen`
  - CRUD de tiendas
- `InventoryScreen`
  - vista de stock por tienda y envios
  - alta de inventario via `createShipment()`
  - buscador de productos WooCommerce para poblar envios
- `SalesScreen`
  - CRUD de ventas y consumo de inventario disponible
- `ExpensesScreen`
  - CRUD de gastos filtrados por fecha, tienda y categoria
- `IncomeScreen`
  - CRUD de ingresos filtrados por fecha, tienda y fuente

## Stores usados por UI

- `authStore`
  - identidad, hidratacion, refresh y perfil
- `checkoutStore`
  - formulario de checkout
- `cartStore`
  - carrito de compras
- `economyStore`
  - refresh ligero de wallet
- `adminStore`
  - filtros admin como tienda seleccionada y rango de fechas
