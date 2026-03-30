# Frontend Admin

## Archivos clave

- `src/modules/admin/services/admin_api.ts`
- `src/modules/admin/services/dashboard_service.ts`
- `src/modules/admin/services/stores_service.ts`
- `src/modules/admin/services/inventory_service.ts`
- `src/modules/admin/services/sales_service.ts`
- `src/modules/admin/services/expenses_service.ts`
- `src/modules/admin/services/income_service.ts`
- `app/api/admin/*`

## Capa de acceso

- `fetchAdminApi()` llama a `/api/admin/*`
- Envia `Authorization: Bearer <token>`
- Si recibe `401`, intenta refresh y reintenta

## Dashboard

### `getDashboardSummary(dateFrom, dateTo)`

- Ruta: `GET /api/admin/dashboard/summary`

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

### `getSalesByStore(dateFrom, dateTo)`

- Ruta: `GET /api/admin/dashboard/sales-by-store`

Response:

```json
[
  {
    "store_id": 1,
    "store_name": "Centro",
    "total_sales": 700,
    "sale_count": 10
  }
]
```

### `getMonthlyTrend(months)`

- Ruta: `GET /api/admin/dashboard/monthly-trend?months=6`

### `getInventoryStatus(threshold)`

- Ruta: `GET /api/admin/dashboard/inventory-status?threshold=5`

Response:

```json
{
  "total_items": 100,
  "low_stock_count": 8,
  "out_of_stock_count": 2,
  "low_stock_items": []
}
```

## Stores

### `getStores(active)`

- Ruta: `GET /api/admin/stores`

### `getStore(id)`

- Ruta: `GET /api/admin/stores/:id`

### `createStore(data)` / `updateStore(id, data)`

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

Response:

```json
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
```

### `deleteStore(id)`

- Ruta: `DELETE /api/admin/stores/:id`

Response:

```json
{
  "message": "Store deactivated"
}
```

## Inventory

### `getShipments(storeId)` / `getShipment(id)`

- Rutas:
  - `GET /api/admin/inventory/shipments`
  - `GET /api/admin/inventory/shipments/:id`

### `createShipment(data)`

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

Response:

```json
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
      "store_id": 1,
      "product_name": "Camisa Oversize",
      "quantity_sent": 10,
      "quantity_remaining": 10
    }
  ]
}
```

### `getStockByStore(storeId)`

- Ruta: `GET /api/admin/inventory/stock-by-store`

### `getInventory(storeId, hasStock)` / `getInventoryItem(id)`

- Rutas:
  - `GET /api/admin/inventory`
  - `GET /api/admin/inventory/:id`

### `createInventoryItem(data)` / `updateInventoryItem(id, data)`

Request:

```json
{
  "store_id": 1,
  "woo_product_id": 100,
  "product_name": "Camisa Oversize",
  "product_sku": "CAM-OVR-01",
  "product_price": 29.99,
  "quantity_sent": 10,
  "quantity_remaining": 8,
  "shipment_date": "2026-03-29",
  "notes": "Ajuste manual"
}
```

### `deleteInventoryItem(id)` / `deleteShipment(id)`

- Rutas:
  - `DELETE /api/admin/inventory/:id`
  - `DELETE /api/admin/inventory/shipments/:id`

## Sales, Expenses, Income

### Sales

- Rutas:
  - `GET /api/admin/sales`
  - `GET /api/admin/sales/:id`
  - `POST /api/admin/sales`
  - `PUT /api/admin/sales/:id`
  - `DELETE /api/admin/sales/:id`

Request de ejemplo:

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

### Expenses

- Rutas:
  - `GET /api/admin/expenses`
  - `GET /api/admin/expenses/:id`
  - `POST /api/admin/expenses`
  - `PUT /api/admin/expenses/:id`
  - `DELETE /api/admin/expenses/:id`

Request de ejemplo:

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

### Income

- Rutas:
  - `GET /api/admin/income`
  - `GET /api/admin/income/:id`
  - `POST /api/admin/income`
  - `PUT /api/admin/income/:id`
  - `DELETE /api/admin/income/:id`

Request de ejemplo:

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

## Naturaleza de la capa

- `dashboard/[...path]` y `woocommerce/[...path]` son proxies GET a Flask.
- El resto de `/api/admin/*` es BFF CRUD hacia Flask.
- `middleware.ts` exige rol administrador para `/api/admin/*`.
