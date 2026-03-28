# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Que es este proyecto

Plataforma e-commerce fullstack para la marca de moda/arte **DHART 11:11**. Dos componentes:

- `dhart_next/` - Frontend en **Next.js 14** (App Router, TypeScript, Tailwind, Zustand, TanStack Query)
- `dhart_back/` - Backend API en **Flask 3** (Python, SQLAlchemy, Flask-Migrate)

## Comandos

### Levantar todo junto
```bash
# Windows PowerShell - abre ambos servicios en consolas separadas
.\start.ps1
```

### Frontend (dhart_next/)
```bash
npm run dev    # Desarrollo (puerto 3000)
npm run build  # Build produccion (output: standalone)
npm run lint   # ESLint
```

### Backend (dhart_back/)
```bash
python run.py                    # Desarrollo (puerto 5000, debug mode)
gunicorn -w 4 "app:create_app()" # Produccion
flask db migrate -m "descripcion" # Nueva migracion
flask db upgrade                  # Aplicar migraciones
```

**Nota:** No hay tests configurados en ningun componente. No existen pytest, jest, ni vitest.

## Arquitectura de 3 backends

El frontend se conecta a 3 backends distintos a traves de sus API Routes (`app/api/`) como proxy layer:

1. **WooCommerce REST API** - Productos, ordenes, clientes, categorias (cache 60-300s)
2. **WordPress REST API** - Blog posts, paginas, autenticacion de usuarios (cache 120s)
3. **Flask API** (dhart_back) - Tiendas fisicas, inventario, ventas, gastos, ingresos, dashboard

Las API Routes del frontend agregan autenticacion (WooCommerce consumer keys, Flask API key via `X-API-Key` header) para que los secrets nunca lleguen al browser.

## Frontend - Patrones clave

### Arquitectura modular
Codigo en `src/modules/` por feature: `auth/`, `admin/`, `shop/`, `blog/`. Cada modulo tiene: `components/`, `hooks/`, `services/`, `store/` (Zustand), `types/`, y un barrel export `index.ts`. El modulo admin tambien tiene `screens/`.

### Flujo de autenticacion
1. Login envia credenciales a `/api/auth/login` -> WordPress `/wp-json/custom/v1/login`
2. Retorna token + user con roles
3. `useAuthStore` (Zustand) persiste token y user en localStorage
4. Rutas admin protegidas por doble capa: `middleware.ts` (verifica Bearer token contra WordPress, chequea rol 'administrator') + hook `useAdminAuth`

### Seguridad
- CSRF middleware en `middleware.ts` (valida origin en POST/PUT/DELETE/PATCH)
- Security headers en `next.config.mjs` (HSTS, CSP, X-Frame-Options)
- Sanitizacion HTML con DOMPurify en `src/lib/security/sanitize.ts` (3 niveles: full HTML, short description, Gutenberg blocks)
- Validacion de inputs en `src/lib/security/validation.ts`

### API clients
- `src/lib/woocommerce.ts` - `fetchWooCommerce<T>()` y `fetchWordPress<T>()` con consumer key/secret via query params
- `src/modules/admin/services/admin_api.ts` - `fetchAdminApi<T>()` con Bearer token, usa `cache: 'no-store'`

## Backend - Patrones clave

### Flask factory pattern
`app/__init__.py` -> `create_app()` inicializa CORS, db, migrate, registra blueprints, importa modelos, y ejecuta `db.create_all()`.

### Autenticacion
Decorador `@require_api_key` en `app/api/auth.py` valida header `X-API-Key` contra `FLASK_API_KEY` config. Todas las rutas lo usan.

### Logica de negocio critica (cascadas)
- **Crear venta** (`POST /api/sales`) -> genera Income automatico (source='venta_tienda') + descuenta `quantity_remaining` del inventario vinculado
- **Eliminar venta** (`DELETE /api/sales/<id>`) -> restaura inventario + elimina income vinculado
- **Actualizar venta** (`PUT /api/sales/<id>`) -> actualiza el income vinculado
- **Eliminar tienda** (`DELETE /api/stores/<id>`) -> soft delete (is_active=False)

### Modelos (app/models/)
Store, StoreInventory, StoreSale, Shipment, Expense, Income. Todos tienen `to_dict()` para serializacion JSON con timestamps UTC.

### Services (app/services/)
- `DashboardService` - metodos estaticos para metricas financieras (summary, sales-by-store, monthly-trend, inventory-status)
- `WooCommerceService` - cliente HTTP para WooCommerce REST API con Basic Auth

## Variables de entorno

### Frontend (.env en dhart_next/)
- `NEXT_PUBLIC_WOOCOMMERCE_URL`, `WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`
- `FLASK_API_URL` (default: http://localhost:5000), `FLASK_API_KEY`
- `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_CLARITY_ID` (analytics)

### Backend (.env en dhart_back/)
- `FLASK_API_KEY` - key compartida con frontend
- `DATABASE_URL` - SQLite en dev, PostgreSQL/Supabase en prod (auto-convierte postgres:// a postgresql://)
- `WOOCOMMERCE_URL`, `WOOCOMMERCE_CONSUMER_KEY`, `WOOCOMMERCE_CONSUMER_SECRET`
- `CORS_ORIGINS` - comma-separated

## Convenciones

- Idioma del codigo: **ingles**. Comentarios y documentacion: **espanol**
- Frontend: TypeScript estricto, modulos por feature, hooks para logica de negocio
- Backend: Flask Blueprints, service layer, decoradores para auth
- Base de datos: SQLite en desarrollo, PostgreSQL (Supabase) en produccion
