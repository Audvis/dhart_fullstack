# Backend Economy

## Prefijos

- `/api/economy`
- `/api/credits`
- `/api/redemptions`

## Economy

### `GET /api/economy/wallet`

Auth:

- `X-API-Key`
- `X-WP-User-Id`

Response:

```json
{
  "id": 1,
  "wp_user_id": 123,
  "points_balance": 1500,
  "credits_balance": 12,
  "free_readings_used": 1,
  "free_readings_limit": 3,
  "free_readings_remaining": 2,
  "created_at": "2026-03-01T00:00:00",
  "updated_at": "2026-03-29T00:00:00"
}
```

### `GET /api/economy/points/history`

Query:

```json
{
  "page": 1,
  "per_page": 20,
  "transaction_type": "game_reward"
}
```

Response:

```json
{
  "transactions": [
    {
      "id": 1,
      "amount": 100,
      "balance_after": 1500,
      "transaction_type": "game_reward",
      "reference_type": "game_session",
      "reference_id": 10,
      "description": "Recompensa por juego",
      "created_at": "2026-03-29T00:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

### `GET /api/economy/credits/history`

Mismo patron de paginacion que puntos.

## Credit purchases

### `GET /api/credits/packages`

Response:

```json
[
  {
    "id": "credits_5",
    "credits": 5,
    "price": 2.99,
    "currency": "USD",
    "label": "5 creditos"
  }
]
```

### `POST /api/credits/purchase`

Request:

```json
{
  "package_id": "credits_5"
}
```

Success `201`:

```json
{
  "purchase": {
    "id": 20,
    "wp_user_id": 123,
    "credits_amount": 5,
    "price_paid": 2.99,
    "currency": "USD",
    "woo_order_id": 9001,
    "status": "pending",
    "created_at": "2026-03-29T00:00:00"
  },
  "checkout_url": "https://shop.example.com/checkout/order-pay/9001"
}
```

Error `400`:

```json
{
  "error": "Paquete no valido"
}
```

### `POST /api/credits/webhook`

Uso:

- webhook WooCommerce
- valida firma `X-WC-Webhook-Signature`

Success:

```json
{
  "message": "Credits added",
  "credits": 5
}
```

### `GET /api/credits/history`

Response:

```json
[
  {
    "id": 20,
    "status": "completed",
    "credits_amount": 5,
    "price_paid": 2.99
  }
]
```

## Redemptions

### `GET /api/redemptions/catalog`

Query:

```json
{
  "page": 1,
  "per_page": 20
}
```

Response:

```json
[
  {
    "woo_product_id": 100,
    "name": "Vela ritual",
    "price": 20,
    "points_cost": 2000,
    "image": "https://...",
    "permalink": "https://shop.example.com/product/vela-ritual"
  }
]
```

### `POST /api/redemptions/`

Request para canje de descuento:

```json
{
  "redemption_type": "discount_code",
  "points_cost": 500,
  "discount_amount": 5
}
```

Request para canje de producto:

```json
{
  "redemption_type": "product",
  "points_cost": 2000,
  "woo_product_id": 100,
  "product_name": "Vela ritual"
}
```

Success `201`:

```json
{
  "redemption": {
    "id": 8,
    "redemption_type": "discount_code",
    "points_spent": 500,
    "discount_code": "DHART-AB12CD34",
    "discount_amount": 5,
    "status": "fulfilled",
    "created_at": "2026-03-29T00:00:00"
  },
  "wallet": {
    "points_balance": 1000,
    "credits_balance": 12
  }
}
```

Error `400`:

```json
{
  "error": "points_cost invalido"
}
```

### `GET /api/redemptions/`

Response:

```json
[
  {
    "id": 8,
    "redemption_type": "discount_code",
    "points_spent": 500,
    "status": "fulfilled"
  }
]
```
