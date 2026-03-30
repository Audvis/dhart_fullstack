# Backend Readings

## Prefijo

- `/api/readings`

## `GET /api/readings/types`

Response:

```json
[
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
]
```

## `GET /api/readings/types/:id`

Response:

```json
{
  "id": 1,
  "slug": "tarot",
  "name": "Tarot",
  "credits_cost": 3
}
```

## `POST /api/readings/sessions`

Auth:

- `X-API-Key`
- `X-WP-User-Id`

Request:

```json
{
  "reading_type_id": 1,
  "user_input": {
    "question": "Que energia domina este mes?",
    "name": "Demo"
  }
}
```

Success `201`:

```json
{
  "session": {
    "id": 30,
    "wp_user_id": 123,
    "reading_type_id": 1,
    "reading_type_name": "Tarot",
    "reading_type_slug": "tarot",
    "was_free_trial": false,
    "credits_consumed": 3,
    "user_input": {
      "question": "Que energia domina este mes?",
      "name": "Demo"
    },
    "ai_response": "Tu lectura indica...",
    "status": "completed",
    "created_at": "2026-03-29T00:00:00"
  },
  "wallet": {
    "points_balance": 1500,
    "credits_balance": 9,
    "free_readings_remaining": 2
  }
}
```

Error `402` por creditos insuficientes:

```json
{
  "error": "Creditos insuficientes",
  "free_remaining": 0,
  "credits_balance": 1,
  "credits_needed": 3
}
```

Error `500` si falla AI:

```json
{
  "error": "Error interno al procesar la lectura. Intente de nuevo mas tarde."
}
```

## `GET /api/readings/sessions`

Query:

```json
{
  "page": 1,
  "per_page": 20,
  "reading_type_id": 1
}
```

Response:

```json
{
  "sessions": [
    {
      "id": 30,
      "reading_type_id": 1,
      "status": "completed"
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

## `GET /api/readings/sessions/:id`

Response:

```json
{
  "id": 30,
  "wp_user_id": 123,
  "reading_type_id": 1,
  "status": "completed",
  "ai_response": "Tu lectura indica..."
}
```
