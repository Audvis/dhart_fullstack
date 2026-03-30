# Frontend Models

## Fuentes

- `src/modules/auth/types/auth.ts`
- `src/modules/economy/types/economy.ts`
- `src/modules/rewards/types/rewards.ts`
- `src/modules/readings/types/readings.ts`
- `src/modules/games/types/games.ts`
- `src/modules/admin/types/admin.ts`
- `src/types/woocommerce.ts`
- `src/types/wordpress.ts`

## Auth

### `User`

```json
{
  "id": 123,
  "username": "demo",
  "email": "demo@example.com",
  "firstName": "Demo",
  "lastName": "User",
  "displayName": "Demo User",
  "avatar": "https://...",
  "roles": ["customer"]
}
```

## Economy

### `UserWallet`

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

### `PointTransaction` / `CreditTransaction`

```json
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
```

## Rewards

### `CreditPackage`

```json
{
  "id": "credits_5",
  "credits": 5,
  "price": 2.99,
  "currency": "USD",
  "label": "5 creditos"
}
```

### `PointRedemption`

```json
{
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
}
```

## Games

### `Game`

```json
{
  "id": 1,
  "slug": "memory",
  "name": "Memory",
  "description": "Juego de memoria",
  "game_type": "memory",
  "config": {
    "grid_size": 4
  },
  "points_reward": 100,
  "credits_reward": 1,
  "is_active": true,
  "created_at": "2026-03-01T00:00:00"
}
```

### `GameSession`

```json
{
  "id": 10,
  "wp_user_id": 123,
  "game_id": 1,
  "game_name": "Memory",
  "game_slug": "memory",
  "status": "completed",
  "score": 1200,
  "result": "win",
  "points_earned": 100,
  "credits_earned": 1,
  "game_data": {},
  "started_at": "2026-03-29T00:00:00",
  "completed_at": "2026-03-29T00:05:00",
  "created_at": "2026-03-29T00:00:00"
}
```

## Readings

### `ReadingType`

```json
{
  "id": 1,
  "slug": "tarot",
  "name": "Tarot",
  "description": "Lectura general",
  "credits_cost": 3,
  "is_free_trial_eligible": true,
  "is_active": true,
  "created_at": "2026-03-01T00:00:00"
}
```

### `ReadingSession`

```json
{
  "id": 30,
  "wp_user_id": 123,
  "reading_type_id": 1,
  "reading_type_name": "Tarot",
  "reading_type_slug": "tarot",
  "was_free_trial": false,
  "credits_consumed": 3,
  "user_input": {
    "question": "Que energia domina este mes?"
  },
  "ai_response": "Tu lectura indica...",
  "status": "completed",
  "created_at": "2026-03-29T00:00:00"
}
```

## Admin

### `Store`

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

### `StoreInventory`

```json
{
  "id": 15,
  "store_id": 1,
  "shipment_id": 7,
  "woo_product_id": 100,
  "product_name": "Camisa Oversize",
  "product_sku": "CAM-OVR-01",
  "product_price": 29.99,
  "quantity_sent": 10,
  "quantity_remaining": 8,
  "shipment_date": "2026-03-29",
  "notes": "Reposicion",
  "created_at": "2026-03-29T00:00:00",
  "store_name": "Sucursal Centro"
}
```

## WooCommerce and WordPress

### Exactitud

- Los tipos TS de WooCommerce y WordPress son parciales pero amplios.
- El payload real puede incluir mas campos de los documentados.
- Los contratos de estas APIs externas deben considerarse dependientes del proveedor, no congelados por este repo.
