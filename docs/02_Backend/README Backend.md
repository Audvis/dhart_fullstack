# Index Backend

## Vista general

Backend montado en `dhart_back` con Flask y Blueprints.

Prefijos registrados:

```text
/api/economy
/api/games
/api/readings
/api/credits
/api/redemptions
```

## Autenticacion y autorizacion

- `X-API-Key`: requerido en casi todas las rutas
- `X-WP-User-Id`: requerido para rutas autenticadas de usuario

## Modulos

- [[Economy]]
- [[Games]]
- [[Readings]]

## Modelos

- [[02_Backend/Models]]

## Referencia Flask

- [[Flask-Backend]]
