# Frontend Games and Readings

## Games

Archivos:

- `src/modules/games/services/games_service.ts`
- proxy `/api/user/games/*`

### `getGames()`

- Ruta efectiva: `GET /api/user/games/`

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

### `getGame(gameId)`

- Ruta efectiva: `GET /api/user/games/:id`

### `startSession(gameId)`

- Ruta efectiva: `POST /api/user/games/sessions`

Request:

```json
{
  "game_id": 1
}
```

Response:

```json
{
  "id": 10,
  "wp_user_id": 123,
  "game_id": 1,
  "game_name": "Memory",
  "game_slug": "memory",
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

### `completeSession(sessionId, data)`

- Ruta efectiva: `PUT /api/user/games/sessions/:id/complete`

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

Response:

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

### `getGameHistory(params)`

- Ruta efectiva: `GET /api/user/games/sessions`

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

## Readings

Archivos:

- `src/modules/readings/services/readings_service.ts`
- proxy `/api/user/readings/*`

### `getReadingTypes()`

- Ruta efectiva: `GET /api/user/readings/types`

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

### `getReadingType(typeId)`

- Ruta efectiva: `GET /api/user/readings/types/:id`

### `requestReading(data)`

- Ruta efectiva: `POST /api/user/readings/sessions`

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

Response:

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

Respuesta de error por creditos insuficientes:

```json
{
  "error": "Creditos insuficientes",
  "free_remaining": 0,
  "credits_balance": 1,
  "credits_needed": 3
}
```

### `getReadingHistory(params)`

- Ruta efectiva: `GET /api/user/readings/sessions`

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

### `getReading(sessionId)`

- Ruta efectiva: `GET /api/user/readings/sessions/:id`
