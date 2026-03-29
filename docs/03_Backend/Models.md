# Backend Models

## Fuentes

- `dhart_back/app/modules/economy/models.py`
- `dhart_back/app/modules/games/models.py`
- `dhart_back/app/modules/readings/models.py`
- `dhart_back/app/modules/admin/models.py`

## Economy

### `UserWallet`

Campos persistidos:

- `id`
- `wp_user_id`
- `points_balance`
- `credits_balance`
- `free_readings_used`
- `free_readings_limit`
- `created_at`
- `updated_at`

Campo derivado en `to_dict()`:

- `free_readings_remaining`

### `PointTransaction`

- `id`
- `wp_user_id`
- `amount`
- `balance_after`
- `transaction_type`
- `reference_type`
- `reference_id`
- `description`
- `created_at`

### `CreditTransaction`

Misma estructura base que `PointTransaction`.

### `CreditPurchase`

- `id`
- `wp_user_id`
- `credits_amount`
- `price_paid`
- `currency`
- `payment_method`
- `woo_order_id`
- `status`
- `created_at`

### `PointRedemption`

- `id`
- `wp_user_id`
- `redemption_type`
- `points_spent`
- `woo_product_id`
- `product_name`
- `discount_code`
- `discount_amount`
- `status`
- `notes`
- `created_at`

## Games

### `Game`

- `id`
- `slug`
- `name`
- `description`
- `game_type`
- `config` JSON
- `points_reward`
- `credits_reward`
- `is_active`
- `created_at`

### `GameSession`

- `id`
- `wp_user_id`
- `game_id`
- `status`
- `score`
- `result`
- `points_earned`
- `credits_earned`
- `game_data` JSON
- `started_at`
- `completed_at`
- `created_at`

Campos agregados por `to_dict()` desde relacion:

- `game_name`
- `game_slug`

## Readings

### `ReadingType`

- `id`
- `slug`
- `name`
- `description`
- `credits_cost`
- `is_free_trial_eligible`
- `system_prompt`
- `is_active`
- `created_at`

Nota:

- `system_prompt` existe en base de datos pero no se expone en `to_dict()`.

### `ReadingSession`

- `id`
- `wp_user_id`
- `reading_type_id`
- `was_free_trial`
- `credits_consumed`
- `user_input` JSON
- `ai_response`
- `status`
- `created_at`

Campos agregados por `to_dict()` desde relacion:

- `reading_type_name`
- `reading_type_slug`

## Admin

### `Store`

- `id`
- `name`
- `address`
- `city`
- `phone`
- `is_active`
- `created_at`
- `updated_at`

### `Shipment`

- `id`
- `store_id`
- `shipment_date`
- `notes`
- `created_at`

Campos calculados en `to_dict()`:

- `store_name`
- `item_count`
- `total_units`
- `total_remaining`
- `items` opcional

### `StoreInventory`

- `id`
- `store_id`
- `shipment_id`
- `woo_product_id`
- `product_name`
- `product_sku`
- `product_price`
- `quantity_sent`
- `quantity_remaining`
- `shipment_date`
- `notes`
- `created_at`

Campo agregado:

- `store_name`

### `StoreSale`

- `id`
- `store_id`
- `inventory_id`
- `woo_product_id`
- `product_name`
- `quantity`
- `unit_price`
- `total_price`
- `payment_method`
- `customer_name`
- `sale_date`
- `notes`
- `created_at`

Campo agregado:

- `store_name`

### `Expense`

- `id`
- `category`
- `description`
- `amount`
- `expense_date`
- `store_id`
- `receipt_url`
- `notes`
- `created_at`

Campo agregado:

- `store_name`

### `Income`

- `id`
- `source`
- `description`
- `amount`
- `income_date`
- `store_id`
- `reference_id`
- `notes`
- `created_at`

Campo agregado:

- `store_name`
