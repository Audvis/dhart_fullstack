# Frontend Shop

## Archivos clave

- `src/modules/shop/services/products_services.ts`
- `src/modules/shop/services/categories_services.ts`
- `src/modules/shop/services/orders_services.ts`
- `app/api/products/*`
- `app/api/categories/route.ts`
- `app/api/orders/*`

## Servicios de productos

### `getProductsServices(params)`

- Ruta: `GET /api/products`

Query soportada:

```json
{
  "search": "camisa",
  "category": 15,
  "min_price": 10,
  "max_price": 90,
  "orderby": "price",
  "order": "asc",
  "on_sale": true,
  "featured": false,
  "page": 1,
  "per_page": 12
}
```

Response:

```json
[
  {
    "id": 100,
    "name": "Camisa Oversize",
    "slug": "camisa-oversize",
    "price": "29.99",
    "regular_price": "39.99",
    "sale_price": "29.99",
    "images": [{ "src": "https://..." }],
    "categories": [{ "id": 15, "name": "Camisas" }]
  }
]
```

### `getRandomProducts()`

- Ruta: `GET /api/products/random`

Response:

```json
[
  {
    "id": 100,
    "name": "Producto random",
    "price": "29.99"
  }
]
```

### `getProductByIdService(productId)`

- Ruta: `GET /api/products/:id`

Response:

```json
{
  "id": 100,
  "name": "Camisa Oversize",
  "slug": "camisa-oversize",
  "description": "<p>...</p>",
  "price": "29.99",
  "images": [{ "src": "https://..." }]
}
```

## Servicios de categorias

### `getCategoriesServices(params)`

- Ruta: `GET /api/categories`

Query:

```json
{
  "search": "camisas",
  "parent": 0,
  "orderby": "name",
  "order": "asc",
  "page": 1,
  "per_page": 50
}
```

Response:

```json
[
  {
    "id": 15,
    "name": "Camisas",
    "slug": "camisas",
    "parent": 0,
    "count": 24
  }
]
```

## Servicios de ordenes

### `createOrderService(payload)`

- Ruta: `POST /api/orders`

Request:

```json
{
  "payment_method": "bacs",
  "payment_method_title": "Transferencia",
  "set_paid": false,
  "customer_id": 123,
  "billing": {
    "first_name": "Demo",
    "last_name": "User",
    "email": "demo@example.com",
    "phone": "555-1234",
    "address_1": "Street 1",
    "city": "CDMX",
    "country": "MX"
  },
  "shipping": {
    "first_name": "Demo",
    "last_name": "User",
    "address_1": "Street 1",
    "city": "CDMX",
    "country": "MX"
  },
  "line_items": [
    {
      "product_id": 100,
      "quantity": 2
    }
  ],
  "customer_note": "Sin contacto"
}
```

Response:

```json
{
  "id": 9001,
  "status": "pending",
  "customer_id": 123,
  "billing": {
    "email": "demo@example.com"
  },
  "shipping_lines": [],
  "line_items": [
    {
      "product_id": 100,
      "quantity": 2
    }
  ],
  "total": "59.98"
}
```

### `getOrdersService(customerId, page, perPage)`

- Ruta: `GET /api/orders?customer=:id&page=:page&per_page=:perPage`

Response:

```json
[
  {
    "id": 9001,
    "status": "processing",
    "customer_id": 123,
    "date_created": "2026-03-29T00:00:00",
    "total": "59.98"
  }
]
```

### `getOrderByIdService(orderId)`

- Ruta: `GET /api/orders/:id`

Response:

```json
{
  "id": 9001,
  "status": "processing",
  "customer_id": 123,
  "line_items": [
    {
      "product_id": 100,
      "name": "Camisa Oversize",
      "quantity": 2,
      "total": "59.98"
    }
  ]
}
```

## Naturaleza de la capa

- `/api/products*`, `/api/categories`, `/api/orders*` son BFF de Next.
- Productos y categorias leen WooCommerce.
- Ordenes crean y consultan WooCommerce directamente desde el servidor Next.
