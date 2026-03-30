# Backend Games

## Prefijo

- `/api/games`

## `GET /api/games/`

Response:

```json
[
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
]
```

## `GET /api/games/:id`

Response:

```json
{
  "id": 1,
  "slug": "memory",
  "name": "Memory",
  "config": {
    "grid_size": 4
  }
}
```

## `POST /api/games/sessions`

Auth:

- `X-API-Key`
- `X-WP-User-Id`

Request:

```json
{
  "game_id": 1
}
```

Success `201`:

```json
{
  "id": 10,
  "wp_user_id": 123,
  "game_id": 1,
  "status": "in_progress",
  "score": 0,
  "result": null,
  "points_earned": 0,
  "credits_earned": 0,
  "game_data": {},
  "started_at": "2026-03-29T00:00:00",
  "completed_at": null,
  "created_at": "2026-03-29T00:00:00"
}
```

Error `400`:

```json
{
  "error": "game_id es requerido"
}
```

## `PUT /api/games/sessions/:id/complete`

Request:

```json
{
  "score": 1200,
  "result": "win",
  "game_data": {
    "level": 2,
    "level_name": "Intermedio",
    "time_seconds": 34
  }
}
```

Success:

```json
{
  "session": {
    "id": 10,
    "status": "completed",
    "score": 1200,
    "result": "win",
    "points_earned": 100,
    "credits_earned": 1
  },
  "wallet": {
    "points_balance": 1500,
    "credits_balance": 12,
    "free_readings_remaining": 2
  }
}
```

Errores frecuentes:

```json
{
  "error": "Sesion ya fue completada"
}
```

```json
{
  "error": "Sesion no pertenece a este usuario"
}
```

## `GET /api/games/sessions`

Query:

```json
{
  "page": 1,
  "per_page": 20,
  "game_id": 1,
  "status": "completed"
}
```

Response:

```json
{
  "sessions": [
    {
      "id": 10,
      "game_id": 1,
      "status": "completed",
      "score": 1200
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

## `GET /api/games/sessions/:id`

Response:

```json
{
  "id": 10,
  "wp_user_id": 123,
  "game_id": 1,
  "status": "completed",
  "score": 1200
}
```
