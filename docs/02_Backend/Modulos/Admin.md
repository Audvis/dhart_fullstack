# Backend Admin

## Prefijos

- `/api/stores`
- `/api/inventory`
- `/api/sales`
- `/api/expenses`
- `/api/income`
- `/api/dashboard`
- `/api/woocommerce`

## Stores

### `GET /api/stores`

Query:

```json
{
  "active": true
}
```

Response:

```json
[
  {
    "id": 1,
    "name": "Sucursal Centro",
    "address": "Av. Principal 123",
    "city": "CDMX",
    "phone": "555-1234",
    "is_active": true,
    "created_at": "2026-03-29T00:00:00",
    "updated_at": "2026-03-29T00:00:00"
  }
]
```

### `POST /api/stores`

Request:

```json
{
  "name": "Sucursal Centro",
  "address": "Av. Principal 123",
  "city": "CDMX",
  "phone": "555-1234",
  "is_active": true
}
```

### `PUT /api/stores/:id`

Mismo payload parcial del modelo `Store`.

### `DELETE /api/stores/:id`

Response:

```json
{
  "message": "Store deactivated"
}
```

## Inventory

### `GET /api/inventory/shipments`

Query:

```json
{
  "store_id": 1
}
```

Response:

```json
[
  {
    "id": 7,
    "store_id": 1,
    "store_name": "Sucursal Centro",
    "shipment_date": "2026-03-29",
    "notes": "Reposicion",
    "item_count": 1,
    "total_units": 10,
    "total_remaining": 10,
    "items": [
      {
        "id": 15,
        "product_name": "Camisa Oversize",
        "quantity_sent": 10,
        "quantity_remaining": 10
      }
    ]
  }
]
```

### `POST /api/inventory/shipments`

Request:

```json
{
  "store_id": 1,
  "shipment_date": "2026-03-29",
  "notes": "Reposicion",
  "items": [
    {
      "woo_product_id": 100,
      "product_name": "Camisa Oversize",
      "product_sku": "CAM-OVR-01",
      "product_price": 29.99,
      "quantity_sent": 10
    }
  ]
}
```

### `GET /api/inventory/stock-by-store`

Response:

```json
[
  {
    "store_id": 1,
    "store_name": "Sucursal Centro",
    "products": [
      {
        "product_name": "Camisa Oversize",
        "product_sku": "CAM-OVR-01",
        "woo_product_id": 100,
        "product_price": 29.99,
        "total_sent": 10,
        "total_remaining": 8
      }
    ],
    "total_sent": 10,
    "total_remaining": 8
  }
]
```

### `GET /api/inventory`

Query:

```json
{
  "store_id": 1,
  "has_stock": true
}
```

### `POST /api/inventory`

Nota:

- La ruta existe en Next BFF y frontend, pero en Flask el blueprint actual no define `POST /api/inventory`.
- La documentacion funcional para alta de stock esta centrada en `POST /api/inventory/shipments`.

### `PUT /api/inventory/:id`

Request:

```json
{
  "product_name": "Camisa Oversize",
  "product_sku": "CAM-OVR-01",
  "product_price": 29.99,
  "quantity_sent": 10,
  "quantity_remaining": 8,
  "shipment_date": "2026-03-29",
  "notes": "Ajuste manual"
}
```

### `DELETE /api/inventory/:id`

Response:

```json
{
  "message": "Inventory item deleted"
}
```

## Sales

### `GET /api/sales`

Query:

```json
{
  "store_id": 1,
  "date_from": "2026-03-01",
  "date_to": "2026-03-31"
}
```

### `POST /api/sales`

Request:

```json
{
  "store_id": 1,
  "inventory_id": 15,
  "woo_product_id": 100,
  "product_name": "Camisa Oversize",
  "quantity": 2,
  "unit_price": 29.99,
  "total_price": 59.98,
  "payment_method": "cash",
  "customer_name": "Demo User",
  "sale_date": "2026-03-29",
  "notes": "Venta mostrador"
}
```

Success:

```json
{
  "id": 40,
  "store_id": 1,
  "inventory_id": 15,
  "woo_product_id": 100,
  "product_name": "Camisa Oversize",
  "quantity": 2,
  "unit_price": 29.99,
  "total_price": 59.98,
  "payment_method": "cash",
  "customer_name": "Demo User",
  "sale_date": "2026-03-29",
  "notes": "Venta mostrador",
  "created_at": "2026-03-29T00:00:00"
}
```

## Expenses

### `GET /api/expenses`

Query:

```json
{
  "category": "marketing",
  "store_id": 1,
  "date_from": "2026-03-01",
  "date_to": "2026-03-31"
}
```

### `POST /api/expenses`

Request:

```json
{
  "category": "marketing",
  "description": "Campana IG",
  "amount": 150,
  "expense_date": "2026-03-29",
  "store_id": 1,
  "receipt_url": "https://...",
  "notes": "Pago mensual"
}
```

## Income

### `GET /api/income`

Query:

```json
{
  "source": "venta_tienda",
  "store_id": 1,
  "date_from": "2026-03-01",
  "date_to": "2026-03-31"
}
```

### `POST /api/income`

Request:

```json
{
  "source": "manual_adjustment",
  "description": "Ingreso extraordinario",
  "amount": 200,
  "income_date": "2026-03-29",
  "store_id": 1,
  "reference_id": "adj_01",
  "notes": "Ajuste"
}
```

## Dashboard

### `GET /api/dashboard/summary`

Query:

```json
{
  "date_from": "2026-03-01",
  "date_to": "2026-03-31"
}
```

Response:

```json
{
  "total_store_sales": 1000,
  "total_expenses": 350,
  "total_income": 1200,
  "net_profit": 850,
  "sale_count": 22,
  "date_from": "2026-03-01",
  "date_to": "2026-03-31"
}
```

### `GET /api/dashboard/sales-by-store`

### `GET /api/dashboard/monthly-trend`

Query:

```json
{
  "months": 6
}
```

### `GET /api/dashboard/inventory-status`

Query:

```json
{
  "threshold": 5
}
```

## WooCommerce admin proxy

### `GET /api/woocommerce/products`

Query:

```json
{
  "page": 1,
  "per_page": 20,
  "search": "camisa"
}
```

### `GET /api/woocommerce/products/:id`

Uso:

- consulta server-side a WooCommerce desde Flask

