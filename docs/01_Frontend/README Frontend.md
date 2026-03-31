# Index Frontend

## Vista general

Frontend montado en `dhart_next`.

Capas principales:

- `app/`: rutas App Router y rutas internas `/api/*`
- `src/modules/`: organizacion por dominio
- `src/lib/`: integraciones, seguridad, JWT, logger, helpers
- `middleware.ts`: proteccion y validacion transversal

## Como leer esta seccion

- Cada nota de modulo documenta servicios frontend.
- Cuando el servicio pega a una ruta interna de Next, esa ruta tambien se documenta.
- Si la ruta interna solo proxya a Flask/WooCommerce/WordPress, se indica explicitamente.

## Modulos

- [[Auth]]
- [[Shop]]
- [[Content]]
- [[Economy-Rewards]]
- [[Games-Readings]]
- [[01_Frontend/Modulos/Admin]]

## Modulos sin API propia

Estos modulos existen en UI pero no exponen contratos HTTP propios:

- `home`
- `pages` server rendering
- componentes de layout y shared UI

## Modelos

- [[01_Frontend/Models]]

## BFF

- [[BFF]]

## UI

- [[UI]]

## Routes

- [[Routes]]

## Shared UI

- [[Shared-UI]]

## Stores

- [[Stores]]

## Referencia

- [[Frontend-Overview]]
- [[Integracion-WooCommerce]]
