# Integración WooCommerce y WordPress con Next.js

Este proyecto integra el frontend de Next.js con WooCommerce y WordPress mediante API routes que actúan como proxy a los endpoints de WooCommerce REST API y WordPress REST API.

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

## Configuración

### 1. Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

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

### 2. Obtener las credenciales de WooCommerce

1. Accede al admin de WordPress: `https://backend.dhart1111.com/wp-admin`
2. Ve a WooCommerce > Settings > Advanced > REST API
3. Crea una nueva API Key con permisos de lectura
4. Copia el Consumer Key y Consumer Secret al archivo `.env.local`

## Endpoints Disponibles

### Productos

#### GET /api/products

Obtiene todos los productos con filtros opcionales.

**Query Parameters:**

- `search` - Buscar por nombre o descripción
- `category` - Filtrar por ID de categoría
- `min_price` - Precio mínimo
- `max_price` - Precio máximo
- `orderby` - Ordenar por: `date`, `title`, `price`
- `order` - Orden: `asc`, `desc`
- `on_sale` - Solo productos en oferta: `true`
- `featured` - Solo productos destacados: `true`
- `per_page` - Productos por página (default: 100)
- `page` - Número de página

**Ejemplo:**

```javascript
// Obtener productos de categoría 5, ordenados por precio ascendente
fetch('/api/products?category=5&orderby=price&order=asc');
```

#### GET /api/products/[id]

Obtiene un producto por su ID.

**Ejemplo:**

```javascript
fetch('/api/products/123');
```

### Categorías

#### GET /api/categories

Obtiene todas las categorías de productos.

**Query Parameters:**

- `search` - Buscar por nombre
- `parent` - Filtrar por categoría padre
- `orderby` - Ordenar por: `id`, `name`, `slug`, `count`
- `order` - Orden: `asc`, `desc`
- `per_page` - Categorías por página (default: 100)

**Ejemplo:**

```javascript
fetch('/api/categories?orderby=name&order=asc');
```

### Posts (WordPress)

#### GET /api/posts

Obtiene posts del blog.

**Query Parameters:**

- `search` - Buscar en título y contenido
- `categories` - Filtrar por IDs de categorías (separadas por coma)
- `tags` - Filtrar por IDs de tags (separadas por coma)
- `orderby` - Ordenar por: `date`, `title`, `modified`
- `order` - Orden: `asc`, `desc`
- `per_page` - Posts por página (default: 10)

**Ejemplo:**

```javascript
fetch('/api/posts?categories=1,2&orderby=date&order=desc');
```

#### GET /api/posts/[slug]

Obtiene un post por su slug.

**Ejemplo:**

```javascript
fetch('/api/posts/mi-primer-post');
```

## Uso en Componentes

### Hook useShop

El hook `useShop` maneja todo el estado de la tienda:

```typescript
const {
  products, // Todos los productos
  categories, // Todas las categorías
  filteredProducts, // Productos filtrados
  isLoading, // Estado de carga

  // Estados de filtros
  searchQuery,
  categoriesFilter,
  priceRange,
  sortBy,
  sortOrder,

  // Handlers
  handleCategoryChange,
  handleSearchChange,
  handlePriceRangeChange,
  handleSortChange,
} = useShop();
```

### Servicios

#### products_services.ts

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

#### categories_services.ts

```typescript
import { getCategoriesServices } from '@/src/modules/shop/services/categories_services';

const categories = await getCategoriesServices({
  orderby: 'name',
  order: 'asc',
});
```

#### posts_services.ts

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
- `WooCommerceCategory` - Categoría de WooCommerce
- `ShopProduct` - Producto simplificado para UI
- `ShopCategory` - Categoría simplificada para UI
- `ProductsQueryParams` - Parámetros de consulta para productos
- `CategoriesQueryParams` - Parámetros de consulta para categorías

### WordPress Types (`src/types/wordpress.ts`)

- `WordPressPost` - Post completo de WordPress
- `WordPressCategory` - Categoría de WordPress
- `WordPressTag` - Tag de WordPress
- `BlogPost` - Post simplificado para UI
- `PostsQueryParams` - Parámetros de consulta para posts

## Funcionalidades Implementadas

### ✅ Búsqueda de Productos

- Búsqueda en tiempo real por nombre y descripción
- Input de búsqueda en la barra lateral

### ✅ Filtrado por Categoría

- Selección múltiple de categorías con checkboxes
- Filtrado automático al seleccionar/deseleccionar

### ✅ Filtrado por Rango de Precio

- Slider doble para seleccionar rango de precio
- Botón "Aplicar Filtros" para ejecutar la búsqueda

### ✅ Ordenamiento

- Ordenar por fecha (más nuevos)
- Ordenar por precio (bajo a alto / alto a bajo)
- Ordenar por nombre (A-Z)

### ✅ Estado de Carga

- Indicador de carga mientras se obtienen los productos
- Mensaje "Cargando productos..."

## Optimizaciones

### Cache

Los API routes implementan revalidación de Next.js:

- **Productos**: 60 segundos
- **Categorías**: 5 minutos (300 segundos)
- **Posts**: 2 minutos (120 segundos)

### Performance

- Uso de `useCallback` para evitar re-renders innecesarios
- Filtrado de categorías múltiples en el cliente
- Parámetros de consulta optimizados

## Próximos Pasos

### Funcionalidades Pendientes

1. **Carrito de Compras**
   - Estado global del carrito
   - Persistencia en localStorage
   - API routes para checkout

2. **Autenticación**
   - Login/Register de usuarios
   - JWT tokens
   - Áreas privadas

3. **Paginación**
   - Implementar paginación de productos
   - Scroll infinito o botones de página

4. **Detalles de Producto**
   - Página dinámica para cada producto
   - Imágenes múltiples
   - Variaciones de producto

5. **Blog Completo**
   - Página de listado de posts
   - Página de detalle de post
   - Categorías y tags del blog

## Troubleshooting

### Error: "Failed to fetch products"

Verifica que:

1. Las credenciales de WooCommerce estén correctas en `.env.local`
2. El backend esté accesible en `https://backend.dhart1111.com`
3. La API de WooCommerce esté habilitada

### No aparecen productos

1. Verifica en el admin de WordPress que hay productos publicados
2. Revisa los logs del servidor Next.js
3. Inspecciona la respuesta de la API en DevTools

### CORS errors

Si ves errores de CORS:

1. Los API routes de Next.js deberían evitar problemas de CORS
2. Verifica que estés usando `/api/products` y no la URL directa de WooCommerce

## Documentación Adicional

- [WooCommerce REST API](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- [WordPress REST API](https://developer.wordpress.org/rest-api/)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
