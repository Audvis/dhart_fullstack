# Contract Accuracy Notes

## Scope

Estas notas distinguen entre contratos exactos del codigo propio y contratos representativos o dependientes de servicios externos.

## Exactos del codigo propio

Se consideran exactos mientras no cambie el codigo del repo:

- respuestas de Flask que salen de `to_dict()` en modelos propios
- respuestas de rutas Next auth (`/api/auth/*`)
- estructuras paginadas propias de economy, games y readings
- respuestas de CRUD admin que pasan directo a Flask

## Representativos o dependientes de proveedor

Se consideran representativos, no cerrados:

- `/api/products*`
- `/api/categories`
- `/api/orders*`
- `/api/posts*`
- `/api/woocommerce/*`
- `pages_server.ts`

Motivo:

- esos contratos dependen de WooCommerce o WordPress
- el repo tipa muchos campos, pero las APIs externas pueden devolver mas propiedades

## Desajustes detectados

### 1. `POST /api/admin/inventory`

Estado:

- existe en frontend y en BFF Next
- no existe en el blueprint Flask actual

Impacto:

- `createInventoryItem()` en frontend no tiene backend Flask real hoy
- el flujo correcto de alta de stock esta en `POST /api/inventory/shipments`

### 2. Seguridad admin repartida entre capas

Estado:

- la proteccion fuerte de rol admin ocurre en `dhart_next/middleware.ts`
- los blueprints Flask admin validan `X-API-Key`, pero no distinguen por rol directamente en sus rutas

Impacto:

- el contrato funcional de admin depende del BFF Next como frontera de seguridad

### 3. `ReadingType.system_prompt`

Estado:

- existe en modelo backend
- no sale en `to_dict()` ni en la documentacion de respuesta publica

Impacto:

- correcto desde seguridad y encapsulacion
- importante para no asumir que el modelo expuesto es igual al persistido

### 4. Contratos WooCommerce y WordPress parciales

Estado:

- los tipos TS del repo son amplios pero no necesariamente exhaustivos
- la documentacion usa subconjuntos utiles de esos payloads

Impacto:

- para integraciones estrictas conviene tratar esos objetos como extensibles

## Regla de lectura recomendada

- si la ruta termina en Flask y serializa un modelo propio: tratar la nota como contrato exacto
- si la ruta pasa por WooCommerce o WordPress: tratar la nota como contrato principal esperado, no como lista exhaustiva de campos

