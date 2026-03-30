# Frontend Economy and Rewards

## Archivos clave

- `src/modules/economy/services/economy_service.ts`
- `src/modules/economy/services/user_api.ts`
- `src/modules/rewards/services/rewards_service.ts`
- `app/api/user/[...path]/route.ts`

## Proxy autenticado

Todos estos servicios pasan por:

- Ruta interna: `/api/user/:path*`
- Headers enviados por Next al backend Flask:

```json
{
  "X-API-Key": "server-side-secret",
  "X-WP-User-Id": "123"
}
```

## Economia

### `getWallet()`

- Ruta efectiva: `GET /api/user/economy/wallet`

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

### `getPointsHistory(params)`

- Ruta efectiva: `GET /api/user/economy/points/history`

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
      "wp_user_id": 123,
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

### `getCreditsHistory(params)`

- Ruta efectiva: `GET /api/user/economy/credits/history`

Response:

```json
{
  "transactions": [
    {
      "id": 1,
      "wp_user_id": 123,
      "amount": 5,
      "balance_after": 12,
      "transaction_type": "purchase",
      "reference_type": "credit_purchase",
      "reference_id": 20,
      "description": "Compra de 5 creditos",
      "created_at": "2026-03-29T00:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

## Rewards

### `getCreditPackages()`

- Ruta efectiva: `GET /api/user/credits/packages`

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

### `purchaseCredits(packageId)`

- Ruta efectiva: `POST /api/user/credits/purchase`

Request:

```json
{
  "package_id": "credits_5"
}
```

Response:

```json
{
  "purchase": {
    "id": 20,
    "wp_user_id": 123,
    "credits_amount": 5,
    "price_paid": 2.99,
    "currency": "USD",
    "payment_method": "bacs",
    "woo_order_id": 9001,
    "status": "pending",
    "created_at": "2026-03-29T00:00:00"
  },
  "checkout_url": "https://shop.example.com/checkout/order-pay/9001"
}
```

### `getPurchaseHistory()`

- Ruta efectiva: `GET /api/user/credits/history`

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

### `getRewardsCatalog(params)`

- Ruta efectiva: `GET /api/user/redemptions/catalog`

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

### `redeemPoints(data)`

- Ruta efectiva: `POST /api/user/redemptions/`

Request:

```json
{
  "redemption_type": "discount_code",
  "points_cost": 500,
  "discount_amount": 5
}
```

Response:

```json
{
  "redemption": {
    "id": 8,
    "wp_user_id": 123,
    "redemption_type": "discount_code",
    "points_spent": 500,
    "woo_product_id": null,
    "product_name": null,
    "discount_code": "DHART-AB12CD34",
    "discount_amount": 5,
    "status": "fulfilled",
    "notes": null,
    "created_at": "2026-03-29T00:00:00"
  },
  "wallet": {
    "points_balance": 1000,
    "credits_balance": 12
  }
}
```

### `getRedemptionHistory()`

- Ruta efectiva: `GET /api/user/redemptions/`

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
