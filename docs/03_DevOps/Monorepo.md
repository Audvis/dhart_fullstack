# Monorepo

## Estructura

```text
dhart_fullstack/
  dhart_next/   -> frontend Next.js 14, App Router, BFF interno
  dhart_back/   -> backend Flask, SQLAlchemy, SQLite
  docs/         -> boveda Obsidian centralizada
```

## Flujo general

### Front publico

1. Pantallas y hooks usan servicios en `dhart_next/src/modules/*/services`.
2. Los servicios llaman a rutas internas `dhart_next/app/api/*`.
3. Las rutas internas hacen una de estas tres cosas:
   - proxy a WooCommerce
   - proxy a WordPress
   - proxy a Flask

### Funcionalidad autenticada

1. `auth_service.ts` obtiene JWT local mediante `/api/auth/login`.
2. El access token queda en estado cliente.
3. El refresh token queda en cookie `httpOnly`.
4. Las llamadas autenticadas usan:
   - `/api/user/[...path]` para economia, juegos, lecturas, recompensas
   - `/api/admin/*` para administracion

### Backend Flask

Los blueprints se registran con estos prefijos:

```text
/api/stores
/api/inventory
/api/sales
/api/expenses
/api/income
/api/dashboard
/api/woocommerce
/api/economy
/api/games
/api/readings
/api/credits
/api/redemptions
```

## Seguridad relevante

- `dhart_next/middleware.ts` protege `/api/admin/*` y valida origen en metodos mutantes.
- `dhart_next/app/api/user/[...path]/route.ts` inyecta `X-API-Key` y `X-WP-User-Id` hacia Flask.
- `dhart_back` valida `X-API-Key` y `X-WP-User-Id` con decoradores.
- `dhart_next/app/api/auth/*` encapsula login JWT, refresh y perfil.

## Modulos funcionales

- Auth
- Shop
- Blog / Pages
- Economy
- Rewards
- Games
- Readings
- Admin
