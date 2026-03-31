# Index Backend

## Vista general

Backend montado en `dhart_back` con Flask y Blueprints.

Prefijos registrados:

```text
/api/stores
/api/inventory
/api/sales
/api/expenses
/api/income
/api/dashboard
/api/woocommerce
/api/economy
/api/games
/api/readings
/api/credits
/api/redemptions
```

## Autenticacion y autorizacion

- `X-API-Key`: requerido en casi todas las rutas
- `X-WP-User-Id`: requerido para rutas autenticadas de usuario
- Las rutas admin hoy dependen del filtro previo en `dhart_next/middleware.ts`

## Modulos

- [[Economy]]
- [[Games]]
- [[Readings]]
- [[02_Backend/Modulos/Admin]]

## Modelos

- [[02_Backend/Models]]

## Referencia Flask

- [[Flask-Backend]]
