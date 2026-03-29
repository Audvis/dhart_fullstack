# DHART Vault

## Inicio rapido

Esta carpeta `docs/` esta preparada para usarse como boveda de Obsidian.

Punto de entrada:

- [[01_Arquitectura/Monorepo]]
- [[02_Frontend/README]]
- [[03_Backend/README]]

## Mapa

- Frontend Next.js: `dhart_next`
- Backend Flask: `dhart_back`
- BFF / proxy interno: rutas `dhart_next/app/api/*`
- API principal de negocio: blueprints Flask bajo `dhart_back/app/modules/*`

## Convenciones

- La documentacion esta separada por capa y por modulo.
- En frontend se documentan servicios consumidos por pantallas/hooks y las rutas internas `/api/*`.
- En backend se documentan endpoints Flask bajo `/api/*`.
- Los ejemplos JSON son representativos del contrato actual del codigo.

## Modulos frontend

- [[02_Frontend/Modulos/Auth]]
- [[02_Frontend/Modulos/Shop]]
- [[02_Frontend/Modulos/Content]]
- [[02_Frontend/Modulos/Economy-Rewards]]
- [[02_Frontend/Modulos/Games-Readings]]
- [[02_Frontend/Modulos/Admin]]

## Modulos backend

- [[03_Backend/Modulos/Economy]]
- [[03_Backend/Modulos/Games]]
- [[03_Backend/Modulos/Readings]]
- [[03_Backend/Modulos/Admin]]

## Exactitud del contrato

- [[01_Arquitectura/Contract-Accuracy]]

## Capa BFF

- [[02_Frontend/BFF]]

## Frontend Navigation

- [[02_Frontend/Routes]]
- [[02_Frontend/Shared-UI]]
- [[02_Frontend/Stores]]
- [[02_Frontend/UI]]
