# Integracion WooCommerce y WordPress con Next.js

Este proyecto integra el frontend de Next.js con WooCommerce y WordPress mediante API routes que actuan como proxy a los endpoints de WooCommerce REST API y WordPress REST API.

## Arquitectura

```
Frontend (Next.js Client Components)
         ↓
Services Layer (products_services, categories_services, posts_services)
         ↓
Next.js API Routes (/api/products, /api/categories, /api/posts)
         ↓
WooCommerce/WordPress REST API (backend.dhart1111.com)
```

## Configuracion

### Variables de Entorno

Crea un archivo `.env.local` en la raiz del proyecto:

```bash
# WooCommerce API Configuration
NEXT_PUBLIC_WOOCOMMERCE_URL=https://backend.dhart1111.com
WOOCOMMERCE_CONSUMER_KEY=ck_xxxxxxxxxxxxx
WOOCOMMERCE_CONSUMER_SECRET=cs_xxxxxxxxxxxxx

# WordPress API Configuration
NEXT_PUBLIC_WORDPRESS_URL=https://backend.dhart1111.com

# API Base URLs (for frontend)
NEXT_PUBLIC_API_BASE_URL=/api

# Environment
NODE_ENV=development
```

### Obtener las credenciales de WooCommerce

1. Accede al admin de WordPress: `https://backend.dhart1111.com/wp-admin`
2. Ve a WooCommerce > Settings > Advanced > REST API
3. Crea una nueva API Key con permisos de lectura
4. Copia el Consumer Key y Consumer Secret al archivo `.env.local`

## Endpoints Disponibles

### Productos

#### GET /api/products

Obtiene todos los productos con filtros opcionales.

**Query Parameters:**

- `search` - Buscar por nombre o descripcion
- `category` - Filtrar por ID de categoria
- `min_price` - Precio minimo
- `max_price` - Precio maximo
- `orderby` - Ordenar por: `date`, `title`, `price`
- `order` - Orden: `asc`, `desc`
- `on_sale` - Solo productos en oferta: `true`
- `featured` - Solo productos destacados: `true`
- `per_page` - Productos por pagina (default: 100)
- `page` - Numero de pagina

**Ejemplo:**

```javascript
// Obtener productos de categoria 5, ordenados por precio ascendente
fetch('/api/products?category=5&orderby=price&order=asc');
```

#### GET /api/products/[id]

Obtiene un producto por su ID.

### Categorias

#### GET /api/categories

Obtiene todas las categorias de productos.

**Query Parameters:**

- `search` - Buscar por nombre
- `parent` - Filtrar por categoria padre
- `orderby` - Ordenar por: `id`, `name`, `slug`, `count`
- `order` - Orden: `asc`, `desc`
- `per_page` - Categorias por pagina (default: 100)

### Posts (WordPress)

#### GET /api/posts

Obtiene posts del blog.

**Query Parameters:**

- `search` - Buscar en titulo y contenido
- `categories` - Filtrar por IDs de categorias (separadas por coma)
- `tags` - Filtrar por IDs de tags (separadas por coma)
- `orderby` - Ordenar por: `date`, `title`, `modified`
- `order` - Orden: `asc`, `desc`
- `per_page` - Posts por pagina (default: 10)

#### GET /api/posts/[slug]

Obtiene un post por su slug.

## Servicios

### products_services.ts

```typescript
import {
  getProductsServices,
  getProductByIdService,
} from '@/src/modules/shop/services/products_services';

// Obtener productos con filtros
const products = await getProductsServices({
  search: 'laptop',
  category: 5,
  min_price: 100,
  max_price: 500,
  orderby: 'price',
  order: 'asc',
});

// Obtener un producto por ID
const product = await getProductByIdService('123');
```

### categories_services.ts

```typescript
import { getCategoriesServices } from '@/src/modules/shop/services/categories_services';

const categories = await getCategoriesServices({
  orderby: 'name',
  order: 'asc',
});
```

### posts_services.ts

```typescript
import { getPostsServices, getPostBySlugService } from '@/src/modules/blog/services/posts_services';

// Obtener posts
const posts = await getPostsServices({
  categories: [1, 2],
  orderby: 'date',
  order: 'desc',
  per_page: 10,
});

// Obtener un post por slug
const post = await getPostBySlugService('mi-primer-post');
```

## Tipos TypeScript

### WooCommerce Types (`src/types/woocommerce.ts`)

- `WooCommerceProduct` - Producto completo de WooCommerce
- `WooCommerceCategory` - Categoria de WooCommerce
- `ShopProduct` - Producto simplificado para UI
- `ShopCategory` - Categoria simplificada para UI
- `ProductsQueryParams` - Parametros de consulta para productos
- `CategoriesQueryParams` - Parametros de consulta para categorias

### WordPress Types (`src/types/wordpress.ts`)

- `WordPressPost` - Post completo de WordPress
- `WordPressCategory` - Categoria de WordPress
- `WordPressTag` - Tag de WordPress
- `BlogPost` - Post simplificado para UI
- `PostsQueryParams` - Parametros de consulta para posts

## Optimizacion de Cache

Los API routes implementan revalidacion de Next.js:

- **Productos**: 60 segundos
- **Categorias**: 5 minutos (300 segundos)
- **Posts**: 2 minutos (120 segundos)

## Troubleshooting

### Error: "Failed to fetch products"

Verifica que:

1. Las credenciales de WooCommerce esten correctas en `.env.local`
2. El backend este accesible en `https://backend.dhart1111.com`
3. La API de WooCommerce este habilitada

### CORS errors

Si ves errores de CORS:

1. Los API routes de Next.js deberian evitar problemas de CORS
2. Verifica que estes usando `/api/products` y no la URL directa de WooCommerce
