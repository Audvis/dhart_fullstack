# CLAUDE.md - Contexto del proyecto DHART 11:11

## Que es este proyecto

Plataforma e-commerce fullstack para la marca de moda/arte **DHART 11:11**. Tiene dos componentes principales:

- `dhart_next/` - Frontend en **Next.js 14** (App Router, TypeScript)
- `dhart_back/` - Backend API en **Flask** (Python, SQLAlchemy)

## Arquitectura de 3 backends

El frontend se conecta a 3 backends distintos a traves de sus API Routes (proxy layer):

1. **WooCommerce REST API** - Productos, ordenes, clientes, categorias
2. **WordPress REST API** - Blog posts, paginas, autenticacion de usuarios
3. **Flask API** (dhart_back) - Tiendas fisicas, inventario, ventas, gastos, ingresos, dashboard

## Frontend (dhart_next/)

### Arquitectura modular
El codigo esta organizado en `src/modules/` por feature:
- `auth/` - Login, registro, perfil (WordPress auth)
- `admin/` - Dashboard, tiendas, inventario, ventas, gastos, ingresos
- `shop/` - Catalogo, carrito, checkout
- `blog/` - Posts de WordPress

Cada modulo tiene: `components/`, `hooks/`, `services/`, `store/` (Zustand), `types/`

### API Routes como proxy
Las rutas en `app/api/` actuan como gateway seguro:
- `app/api/admin/*` -> proxea a Flask (`FLASK_API_URL`) con header `X-API-Key`
- `app/api/products/*`, `app/api/categories/*` -> WooCommerce (con cache 60-300s)
- `app/api/posts/*` -> WordPress REST API (cache 120s)
- `app/api/auth/*` -> WordPress custom endpoint
- `app/api/orders/*` -> WooCommerce

### Seguridad
- CSRF middleware en `middleware.ts`
- Validacion de inputs en `src/lib/security/validation.ts`
- Sanitizacion HTML con DOMPurify en `src/lib/security/sanitize.ts`
- Security headers en `next.config.mjs`

### Comandos
```bash
npm run dev    # Desarrollo (puerto 3000)
npm run build  # Build produccion
npm run lint   # ESLint
```

## Backend (dhart_back/)

### Estructura Flask
- `app/api/` - Blueprints con endpoints REST
- `app/models/` - Modelos SQLAlchemy (Store, StoreInventory, StoreSale, Expense, Income, Shipment)
- `app/services/` - Logica de negocio (DashboardService, WooCommerceService)

### Endpoints principales
- `GET/POST /api/stores` - CRUD tiendas
- `GET/POST /api/inventory/shipments` - Envios con items
- `GET/POST /api/sales` - Ventas (auto-genera Income y descuenta inventario)
- `GET/POST /api/expenses` - Gastos
- `GET/POST /api/income` - Ingresos
- `GET /api/dashboard/summary|sales-by-store|monthly-trend|inventory-status` - Analiticas

### Autenticacion
Todas las rutas requieren header `X-API-Key` (decorador `@require_api_key`).

### Logica importante
- Crear venta -> genera Income automatico (source='venta_tienda')
- Crear venta con inventory_id -> descuenta quantity_remaining
- Eliminar venta -> restaura inventario y elimina income vinculado
- DELETE /api/stores/<id> -> soft delete (is_active=False)

### Comandos
```bash
python run.py                    # Desarrollo (puerto 5000)
gunicorn -w 4 "app:create_app()" # Produccion
flask db migrate -m "cambio"     # Nueva migracion
flask db upgrade                 # Aplicar migraciones
```

## Variables de entorno

### Frontend (.env)
- `NEXT_PUBLIC_WOOCOMMERCE_URL` - URL de WordPress/WooCommerce
- `WOOCOMMERCE_CONSUMER_KEY` / `WOOCOMMERCE_CONSUMER_SECRET` - Credenciales WC
- `FLASK_API_URL` - URL del backend Flask (default: http://localhost:5000)
- `FLASK_API_KEY` - API key para autenticar con Flask
- `NEXT_PUBLIC_GA4_ID` / `NEXT_PUBLIC_CLARITY_ID` - Analytics

### Backend (.env)
- `FLASK_API_KEY` - Key de autenticacion
- `DATABASE_URL` - URI de base de datos (default: sqlite:///dhart_admin.db)
- `WOOCOMMERCE_URL` / `WOOCOMMERCE_CONSUMER_KEY` / `WOOCOMMERCE_CONSUMER_SECRET`
- `CORS_ORIGINS` - Origenes permitidos

## Convenciones de codigo

- Frontend: TypeScript estricto, modulos por feature, hooks para logica de negocio
- Backend: Flask Blueprints, service layer, decoradores para auth
- Idioma del codigo: ingles. Comentarios y documentacion: espanol
- Base de datos: SQLite en desarrollo, configurable via DATABASE_URL
