# DHART 11:11 - Frontend Documentation

## Descripcion General

Aplicacion frontend construida con **Next.js 14** (App Router) para la plataforma e-commerce DHART 11:11.
Integra WooCommerce para productos/ordenes, WordPress para blog/contenido, y un backend Flask para administracion de tiendas fisicas.

---

## Stack Tecnologico

| Tecnologia     | Version | Uso                                    |
| -------------- | ------- | -------------------------------------- |
| Next.js        | 14.2.33 | Framework principal (App Router)       |
| React          | 18.3.1  | UI Library                             |
| TypeScript     | 5       | Tipado estatico                        |
| Tailwind CSS   | 3.4.16  | Estilos utilitarios                    |
| Zustand        | 4.5.2   | Estado global del cliente              |
| TanStack Query | 5.59.16 | Cache y fetching de datos del servidor |
| DOMPurify      | 3.3.0   | Sanitizacion HTML (prevencion XSS)     |
| Recharts       | 3.8.0   | Graficas y visualizacion de datos      |
| Sonner         | 2.0.7   | Notificaciones toast                   |
| Sharp          | 0.34.5  | Optimizacion de imagenes               |
| next-themes    | 0.4.6   | Soporte dark mode                      |

---

## Estructura del Proyecto

```
dhart_next/
├── app/                          # Next.js App Router
│   ├── admin/                    # Panel de administracion (protegido)
│   │   ├── dashboard/            # Dashboard con analiticas
│   │   ├── expenses/             # Gestion de gastos
│   │   ├── income/               # Gestion de ingresos
│   │   ├── inventory/            # Inventario y envios
│   │   ├── sales/                # Registro de ventas
│   │   ├── stores/               # Gestion de tiendas
│   │   └── layout.tsx            # Layout del admin
│   ├── api/                      # API Routes (proxy layer)
│   │   ├── admin/                # Proxy al backend Flask
│   │   ├── auth/                 # Autenticacion (WordPress)
│   │   ├── categories/           # Categorias WooCommerce
│   │   ├── orders/               # Ordenes WooCommerce
│   │   ├── posts/                # Blog WordPress
│   │   └── products/             # Productos WooCommerce
│   ├── auth/                     # Paginas de login/registro
│   ├── blog/                     # Blog
│   ├── contact/                  # Contacto
│   ├── product/                  # Detalle de producto
│   ├── profile/                  # Perfil de usuario
│   ├── shop/                     # Tienda
│   ├── layout.tsx                # Layout raiz (GA4, Clarity)
│   ├── page.tsx                  # Homepage
│   ├── globals.css               # Estilos globales
│   ├── robots.ts                 # SEO
│   └── sitemap.ts                # SEO
├── src/
│   ├── lib/                      # Utilidades
│   │   ├── logger.ts             # Logger centralizado
│   │   ├── woocommerce.ts        # Cliente WooCommerce
│   │   └── security/             # Validacion y sanitizacion
│   ├── modules/                  # Modulos por feature
│   │   ├── admin/                # Modulo de administracion
│   │   ├── auth/                 # Modulo de autenticacion
│   │   ├── blog/                 # Modulo de blog
│   │   ├── home/                 # Modulo de homepage
│   │   ├── pages/                # Modulo de paginas WordPress
│   │   └── shop/                 # Modulo de tienda
│   ├── shared/                   # Componentes compartidos
│   │   └── ui/                   # Libreria de componentes UI
│   └── types/                    # Tipos globales
│       ├── woocommerce.ts
│       └── wordpress.ts
├── public/                       # Assets estaticos
├── middleware.ts                  # CSRF y seguridad
├── next.config.mjs               # Config Next.js (headers, imagenes)
├── tailwind.config.ts            # Config Tailwind
├── Dockerfile                    # Build multi-stage para produccion
└── .env.example                  # Template de variables de entorno
```

---

## Arquitectura Modular

Cada modulo en `src/modules/` sigue esta estructura:

```
modulo/
├── components/     # Componentes React del modulo
├── hooks/          # Custom hooks (logica de negocio)
├── services/       # Llamadas a API
├── store/          # Estado Zustand
├── screens/        # Pantallas/vistas completas
└── types/          # Tipos TypeScript del modulo
```

### Modulos Principales

| Modulo    | Descripcion             | Componentes Clave                                                                         |
| --------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| **auth**  | Autenticacion y perfil  | LoginForm, RegisterForm, UserMenu, UserProfile                                            |
| **admin** | Panel de administracion | DashboardScreen, StoresScreen, InventoryScreen, ExpensesScreen, IncomeScreen, SalesScreen |
| **shop**  | Catalogo y carrito      | CartDrawer, CartIcon, Checkout                                                            |
| **blog**  | Blog WordPress          | BlogPostCard, BlogPostDetail, BlogPageContent                                             |
| **home**  | Homepage                | HomeBlogSection, HomeNovedades                                                            |
| **pages** | Paginas WordPress       | WordPressPageContent                                                                      |

---

## Variables de Entorno

```env
# WooCommerce / WordPress
NEXT_PUBLIC_WOOCOMMERCE_URL=https://tu-dominio.com
WOOCOMMERCE_CONSUMER_KEY=ck_tu_key
WOOCOMMERCE_CONSUMER_SECRET=cs_tu_secret
NEXT_PUBLIC_WORDPRESS_URL=https://tu-dominio.com

# Backend Flask
FLASK_API_URL=http://localhost:5000
FLASK_API_KEY=tu_api_key_segura

# Publicas
NEXT_PUBLIC_API_BASE_URL=https://tu-dominio.com
NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX
NEXT_PUBLIC_CLARITY_ID=tu_clarity_id

# Entorno
NODE_ENV=production
```

> Las variables con `NEXT_PUBLIC_` son visibles en el cliente. Las demas solo existen en el servidor.

---

## API Routes (Proxy Layer)

Next.js actua como **gateway seguro** entre el cliente y los backends. Esto permite:

- Ocultar credenciales del servidor (WooCommerce keys, Flask API key)
- Validar inputs antes de reenviar
- Controlar cache por endpoint
- Manejar errores de forma uniforme

### Endpoints de Autenticacion

| Metodo | Ruta                 | Descripcion               | Backend                             |
| ------ | -------------------- | ------------------------- | ----------------------------------- |
| POST   | `/api/auth/login`    | Login de usuario          | WordPress custom endpoint           |
| POST   | `/api/auth/me`       | Validar sesion actual     | WordPress custom endpoint           |
| POST   | `/api/auth/register` | Registro de nuevo cliente | WooCommerce `/wc/v3/customers`      |
| PUT    | `/api/auth/profile`  | Actualizar perfil         | WooCommerce `/wc/v3/customers/{id}` |

### Endpoints Publicos (con cache)

| Metodo   | Ruta                 | Descripcion           | Cache | Backend     |
| -------- | -------------------- | --------------------- | ----- | ----------- |
| GET      | `/api/products`      | Listar productos      | 60s   | WooCommerce |
| GET      | `/api/products/[id]` | Detalle de producto   | 60s   | WooCommerce |
| GET      | `/api/categories`    | Listar categorias     | 300s  | WooCommerce |
| GET      | `/api/posts`         | Listar posts del blog | 120s  | WordPress   |
| GET      | `/api/posts/[slug]`  | Detalle de post       | 120s  | WordPress   |
| GET/POST | `/api/orders`        | Listar/crear ordenes  | -     | WooCommerce |
| GET      | `/api/orders/[id]`   | Detalle de orden      | -     | WooCommerce |

### Endpoints Admin (proxy a Flask, sin cache)

| Metodo           | Ruta                                  | Descripcion                      |
| ---------------- | ------------------------------------- | -------------------------------- |
| GET, POST        | `/api/admin/stores`                   | Listar/crear tiendas             |
| GET, PUT, DELETE | `/api/admin/stores/[id]`              | CRUD tienda individual           |
| GET, POST        | `/api/admin/inventory`                | Listar/crear items de inventario |
| GET, PUT, DELETE | `/api/admin/inventory/[id]`           | CRUD item de inventario          |
| GET, POST        | `/api/admin/inventory/shipments`      | Listar/crear envios              |
| GET, DELETE      | `/api/admin/inventory/shipments/[id]` | Ver/eliminar envio               |
| GET              | `/api/admin/inventory/stock-by-store` | Stock agrupado por tienda        |
| GET, POST        | `/api/admin/expenses`                 | Listar/crear gastos              |
| GET, PUT, DELETE | `/api/admin/expenses/[id]`            | CRUD gasto individual            |
| GET, POST        | `/api/admin/income`                   | Listar/crear ingresos            |
| GET, PUT, DELETE | `/api/admin/income/[id]`              | CRUD ingreso individual          |
| GET, POST        | `/api/admin/sales`                    | Listar/crear ventas              |
| GET, PUT, DELETE | `/api/admin/sales/[id]`               | CRUD venta individual            |
| GET              | `/api/admin/dashboard/[...path]`      | Analiticas del dashboard         |
| GET              | `/api/admin/woocommerce/[...path]`    | Proxy WooCommerce via Flask      |

---

## Flujo de Autenticacion

1. Usuario ingresa credenciales en `LoginForm`
2. `POST /api/auth/login` valida contra WordPress
3. Se genera un token (Base64 de `username:password`)
4. Token se almacena en `localStorage` via Zustand store
5. Peticiones subsiguientes usan `/api/auth/me` para verificar sesion
6. Hook `useAdminAuth()` verifica rol `administrator` para rutas admin
7. Redireccion automatica: a login si no autenticado, a home si no es admin

---

## Patrones de Llamadas API

### Endpoints Publicos (WooCommerce directo)

```typescript
// src/lib/woocommerce.ts
const products = await fetchWooCommerce<WooCommerceProduct[]>(
  'products',
  { page: 1, per_page: 20 },
  { next: { revalidate: 60 } },
);
```

### Endpoints Admin (proxy a Flask)

```typescript
// src/modules/admin/services/admin_api.ts
const stores = await fetchAdminApi<Store[]>('stores');
```

### Patron de Services

```typescript
// Cada modulo expone funciones de servicio que envuelven las llamadas
export async function getStores(): Promise<Store[]> {
  return fetchAdminApi<Store[]>('stores');
}
```

### Hooks con TanStack Query

```typescript
// Los hooks usan React Query para cache y refetch automatico
const { data, isLoading, error } = useQuery({
  queryKey: ['stores'],
  queryFn: getStores,
});
```

---

## Seguridad

### Middleware (`middleware.ts`)

- **Proteccion CSRF**: Valida headers `Origin` en peticiones POST/PUT/DELETE/PATCH
- **Headers de seguridad**: `X-Content-Type-Options: nosniff`
- **Scope**: Todas las rutas excepto assets estaticos

### Validacion de Inputs (`src/lib/security/validation.ts`)

| Funcion                  | Descripcion                                                   |
| ------------------------ | ------------------------------------------------------------- |
| `validateInteger()`      | Limites min/max, manejo de NaN                                |
| `validateFloat()`        | Validacion decimal con restricciones                          |
| `validateString()`       | Limites de longitud, trimming                                 |
| `validateEmail()`        | Regex RFC-compliant, max 254 chars                            |
| `validatePassword()`     | Min 12 chars, mayuscula, minuscula, numero, caracter especial |
| `validateUsername()`     | 3-30 chars, alfanumerico + guion/underscore                   |
| `sanitizeSearchQuery()`  | Remueve `<>` y comillas, max 100 chars                        |
| `validateIntegerArray()` | Parsea IDs separados por coma, max 50                         |

### Sanitizacion HTML (`src/lib/security/sanitize.ts`)

| Funcion                      | Uso                                             |
| ---------------------------- | ----------------------------------------------- |
| `sanitizeHTML()`             | Allowlist completo (parrafos, imagenes, tablas) |
| `sanitizeShortDescription()` | Restrictivo (p, br, strong, em, u, a)           |
| `sanitizeGutenbergHTML()`    | Extendido para bloques WordPress                |
| `stripHTML()`                | Elimina todo HTML, conserva texto               |

### Headers de Seguridad (`next.config.mjs`)

- Content-Security-Policy
- Strict-Transport-Security
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy

---

## Estrategia de Cache

| Tipo de Endpoint | Cache        | Razon                                 |
| ---------------- | ------------ | ------------------------------------- |
| Productos        | 60 segundos  | Datos publicos, cambios moderados     |
| Categorias       | 300 segundos | Datos estables                        |
| Posts del blog   | 120 segundos | Contenido semi-estatico               |
| Admin (todos)    | `no-store`   | Datos en tiempo real para operaciones |
| Autenticacion    | Sin cache    | Datos sensibles                       |

---

## Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (puerto 3000)
npm run dev

# Build de produccion
npm run build

# Iniciar produccion
npm start

# Lint
npm run lint
```

---

## Docker

```dockerfile
# Build multi-stage optimizado
# Base: Node 20 Alpine
# Output: standalone (optimizado para contenedores)
# Puerto: 3000
# Usuario: nextjs (non-root)

docker build -t dhart-frontend .
docker run -p 3000:3000 dhart-frontend
```

---

## Analiticas

- **Google Analytics 4**: Tracking de paginas y eventos (`NEXT_PUBLIC_GA4_ID`)
- **Microsoft Clarity**: Heatmaps y grabaciones de sesion (`NEXT_PUBLIC_CLARITY_ID`)
- Integrados en `app/layout.tsx`

---

## Arquitectura de Conexion

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Cliente    │────>│  Next.js API     │────>│  WooCommerce    │
│   (React)   │     │  Routes (Proxy)  │     │  REST API       │
└─────────────┘     │                  │     └─────────────────┘
                    │                  │     ┌─────────────────┐
                    │                  │────>│  WordPress      │
                    │                  │     │  REST API       │
                    │                  │     └─────────────────┘
                    │                  │     ┌─────────────────┐
                    │                  │────>│  Flask API      │
                    │                  │     │  (Backend)      │
                    └──────────────────┘     └─────────────────┘
```

- **Publico**: Productos, categorias, posts -> WooCommerce/WordPress
- **E-commerce**: Ordenes, clientes -> WooCommerce
- **Administracion**: Tiendas, inventario, finanzas -> Flask API
