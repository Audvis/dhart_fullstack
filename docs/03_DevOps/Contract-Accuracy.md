# Exactitud de contratos

## Criterio

La documentacion debe reflejar solo rutas y modulos presentes en el codigo actual.

## Rutas con contrato propio

- `/api/auth/*`
- `/api/products`
- `/api/categories`
- `/api/orders`
- `/api/posts`
- `/api/user/[...path]`

## Rutas Flask activas

- `/api/economy`
- `/api/games`
- `/api/readings`
- `/api/credits`
- `/api/redemptions`

## Regla de mantenimiento

Cuando se agregue o retire una ruta, actualizar en el mismo cambio:

- `docs/01_Frontend/Routes.md`
- `docs/01_Frontend/BFF.md`
- `docs/02_Backend/README Backend.md`
- `docs/04_Analisis-App.md`
- `docs/05_Funcionalidades.md`
