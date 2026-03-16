# DHART 11:11 - Backend Documentation

## Descripcion General

API REST construida con **Flask** para la administracion de tiendas fisicas de DHART 11:11.
Gestiona tiendas, inventario, envios, ventas, gastos, ingresos y analiticas del dashboard.
Se integra con WooCommerce para sincronizar productos.

---

## Stack Tecnologico

| Tecnologia | Version | Uso |
|---|---|---|
| Flask | 3.0.3 | Framework web |
| Flask-SQLAlchemy | 3.1.1 | ORM para base de datos |
| Flask-Migrate | 4.0.7 | Migraciones de base de datos (Alembic) |
| Flask-CORS | 4.0.1 | Control de origenes cruzados |
| requests | 2.32.3 | Cliente HTTP (WooCommerce API) |
| python-dotenv | 1.0.1 | Variables de entorno |
| Gunicorn | 22.0.0 | Servidor WSGI para produccion |
| SQLite | - | Base de datos por defecto |

---

## Estructura del Proyecto

```
dhart_back/
├── app/
│   ├── __init__.py               # Factory de la aplicacion Flask
│   ├── config.py                 # Configuracion (env vars)
│   ├── extensions.py             # Instancias de SQLAlchemy y Migrate
│   ├── api/                      # Blueprints (rutas)
│   │   ├── __init__.py           # Registro de blueprints
│   │   ├── auth.py               # Decorador @require_api_key
│   │   ├── stores.py             # CRUD de tiendas
│   │   ├── inventory.py          # Inventario y envios
│   │   ├── sales.py              # Ventas
│   │   ├── expenses.py           # Gastos
│   │   ├── income.py             # Ingresos
│   │   ├── dashboard.py          # Analiticas
│   │   └── woocommerce.py        # Proxy a WooCommerce
│   ├── models/                   # Modelos SQLAlchemy
│   │   ├── __init__.py
│   │   ├── store.py              # Tienda
│   │   ├── store_inventory.py    # Inventario por tienda
│   │   ├── store_sale.py         # Ventas
│   │   ├── expense.py            # Gastos
│   │   ├── income.py             # Ingresos
│   │   └── shipment.py           # Envios
│   └── services/                 # Logica de negocio
│       ├── __init__.py
│       ├── dashboard_service.py  # Calculos del dashboard
│       └── woocommerce_service.py # Cliente WooCommerce
├── run.py                        # Punto de entrada
├── requirements.txt              # Dependencias Python
├── .env.example                  # Template de variables
└── .env                          # Variables locales
```

---

## Variables de Entorno

```env
# Autenticacion
FLASK_API_KEY=cambiar-a-una-key-segura

# Base de datos
DATABASE_URL=sqlite:///dhart_admin.db

# WooCommerce
WOOCOMMERCE_URL=https://admin.dhart1111.com
WOOCOMMERCE_CONSUMER_KEY=ck_tu_key
WOOCOMMERCE_CONSUMER_SECRET=cs_tu_secret

# CORS
CORS_ORIGINS=http://localhost:3000

# Entorno
FLASK_ENV=development
```

---

## Autenticacion

Todas las rutas estan protegidas con el decorador `@require_api_key`.

**Mecanismo:**
- El cliente debe enviar el header `X-API-Key` en cada peticion
- El valor se compara contra `FLASK_API_KEY` en la configuracion
- Si no coincide o no esta presente, retorna `401 Unauthorized`

```python
# Ejemplo de uso en un endpoint
@stores_bp.route('/', methods=['GET'])
@require_api_key
def get_stores():
    ...
```

**Request de ejemplo:**
```bash
curl -H "X-API-Key: tu_api_key" http://localhost:5000/api/stores
```

---

## Modelos de Base de Datos

### Store (Tienda)
**Tabla:** `stores`

| Campo | Tipo | Requerido | Default | Descripcion |
|---|---|---|---|---|
| id | Integer | PK | Auto | Identificador unico |
| name | String(200) | Si | - | Nombre de la tienda |
| address | String(500) | No | - | Direccion |
| city | String(100) | No | - | Ciudad |
| phone | String(50) | No | - | Telefono |
| is_active | Boolean | No | True | Estado activo/inactivo |
| created_at | DateTime | No | now() | Fecha de creacion |
| updated_at | DateTime | No | now() | Ultima actualizacion |

**Relaciones:** inventory (1:N), sales (1:N), shipments (1:N), expenses (1:N), incomes (1:N)

---

### StoreInventory (Inventario)
**Tabla:** `store_inventory`

| Campo | Tipo | Requerido | Default | Descripcion |
|---|---|---|---|---|
| id | Integer | PK | Auto | Identificador unico |
| store_id | Integer (FK) | Si | - | Tienda asociada |
| shipment_id | Integer (FK) | No | - | Envio asociado |
| woo_product_id | Integer | No | - | ID producto WooCommerce |
| product_name | String(300) | Si | - | Nombre del producto |
| product_sku | String(100) | No | - | SKU del producto |
| product_price | Float | No | 0 | Precio del producto |
| quantity_sent | Integer | No | 0 | Cantidad enviada |
| quantity_remaining | Integer | No | 0 | Cantidad disponible |
| shipment_date | Date | No | - | Fecha de envio |
| notes | Text | No | - | Notas |
| created_at | DateTime | No | now() | Fecha de creacion |

**Relaciones:** store (N:1), shipment (N:1), sales (1:N)

---

### StoreSale (Venta)
**Tabla:** `store_sales`

| Campo | Tipo | Requerido | Default | Descripcion |
|---|---|---|---|---|
| id | Integer | PK | Auto | Identificador unico |
| store_id | Integer (FK) | Si | - | Tienda donde se vendio |
| inventory_id | Integer (FK) | No | - | Item de inventario vinculado |
| woo_product_id | Integer | No | - | ID producto WooCommerce |
| product_name | String(300) | Si | - | Nombre del producto |
| quantity | Integer | No | 1 | Cantidad vendida |
| unit_price | Float | Si | - | Precio unitario |
| total_price | Float | Si | - | Precio total |
| payment_method | String(50) | No | 'cash' | Metodo de pago |
| customer_name | String(200) | No | - | Nombre del cliente |
| sale_date | Date | No | hoy | Fecha de venta |
| notes | Text | No | - | Notas |
| created_at | DateTime | No | now() | Fecha de creacion |

**Comportamiento especial:**
- Al crear una venta se genera automaticamente un registro de `Income` con `source='venta_tienda'`
- Si tiene `inventory_id`, se descuenta `quantity_remaining` del inventario
- Al eliminar una venta, se elimina el ingreso vinculado y se restaura el inventario

---

### Expense (Gasto)
**Tabla:** `expenses`

| Campo | Tipo | Requerido | Default | Descripcion |
|---|---|---|---|---|
| id | Integer | PK | Auto | Identificador unico |
| category | String(100) | Si | - | Categoria del gasto |
| description | String(500) | Si | - | Descripcion |
| amount | Float | Si | - | Monto |
| expense_date | Date | No | hoy | Fecha del gasto |
| store_id | Integer (FK) | No | - | Tienda asociada (opcional) |
| receipt_url | String(500) | No | - | URL del recibo |
| notes | Text | No | - | Notas |
| created_at | DateTime | No | now() | Fecha de creacion |

---

### Income (Ingreso)
**Tabla:** `incomes`

| Campo | Tipo | Requerido | Default | Descripcion |
|---|---|---|---|---|
| id | Integer | PK | Auto | Identificador unico |
| source | String(100) | Si | - | Fuente del ingreso |
| description | String(500) | Si | - | Descripcion |
| amount | Float | Si | - | Monto |
| income_date | Date | No | hoy | Fecha del ingreso |
| store_id | Integer (FK) | No | - | Tienda asociada (opcional) |
| reference_id | String(100) | No | - | Referencia (ej: 'sale_123') |
| notes | Text | No | - | Notas |
| created_at | DateTime | No | now() | Fecha de creacion |

> Los ingresos con `source='venta_tienda'` y `reference_id='sale_{id}'` son creados automaticamente al registrar una venta.

---

### Shipment (Envio)
**Tabla:** `shipments`

| Campo | Tipo | Requerido | Default | Descripcion |
|---|---|---|---|---|
| id | Integer | PK | Auto | Identificador unico |
| store_id | Integer (FK) | Si | - | Tienda destino |
| shipment_date | Date | No | hoy | Fecha del envio |
| notes | Text | No | - | Notas |
| created_at | DateTime | No | now() | Fecha de creacion |

**Campos calculados en `to_dict()`:** `item_count`, `total_units`, `total_remaining`

**Relaciones:** store (N:1), items (1:N -> StoreInventory)

---

## Endpoints API

### Tiendas (`/api/stores`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/stores` | Listar tiendas | `active` (query, bool, opcional) |
| GET | `/api/stores/<id>` | Obtener tienda | `id` (path) |
| POST | `/api/stores` | Crear tienda | `name` (requerido), `address`, `city`, `phone`, `is_active` |
| PUT | `/api/stores/<id>` | Actualizar tienda | Cualquier campo en body JSON |
| DELETE | `/api/stores/<id>` | Desactivar tienda | Solo cambia `is_active=False` |

---

### Inventario (`/api/inventory`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/inventory` | Listar inventario | `store_id`, `has_stock` (bool) |
| GET | `/api/inventory/<id>` | Obtener item | `id` (path) |
| PUT | `/api/inventory/<id>` | Actualizar item | Campos del inventario en body |
| DELETE | `/api/inventory/<id>` | Eliminar item | `id` (path) |

### Envios (`/api/inventory/shipments`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/inventory/shipments` | Listar envios | `store_id` (query, opcional) |
| GET | `/api/inventory/shipments/<id>` | Detalle de envio | `id` (path) |
| POST | `/api/inventory/shipments` | Crear envio | `store_id` (req), `items[]` (req), `shipment_date`, `notes` |
| DELETE | `/api/inventory/shipments/<id>` | Eliminar envio | Elimina items de inventario asociados |

**Estructura de item en envio:**
```json
{
  "product_name": "Camiseta DHART",
  "quantity_sent": 10,
  "woo_product_id": 123,
  "product_sku": "DH-CAM-001",
  "product_price": 450.00
}
```

### Stock por tienda

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/inventory/stock-by-store` | Stock agrupado | `store_id` (query, opcional) |

---

### Ventas (`/api/sales`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/sales` | Listar ventas | `store_id`, `date_from`, `date_to` (ISO) |
| GET | `/api/sales/<id>` | Obtener venta | `id` (path) |
| POST | `/api/sales` | Crear venta | `store_id`, `product_name` (req), `quantity`, `unit_price`, `total_price`, `payment_method`, `customer_name`, `sale_date`, `inventory_id`, `woo_product_id`, `notes` |
| PUT | `/api/sales/<id>` | Actualizar venta | Campos en body |
| DELETE | `/api/sales/<id>` | Eliminar venta | Restaura inventario y elimina ingreso vinculado |

---

### Gastos (`/api/expenses`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/expenses` | Listar gastos | `category`, `date_from`, `date_to`, `store_id` |
| GET | `/api/expenses/<id>` | Obtener gasto | `id` (path) |
| POST | `/api/expenses` | Crear gasto | `category`, `description`, `amount` (req), `expense_date`, `store_id`, `receipt_url`, `notes` |
| PUT | `/api/expenses/<id>` | Actualizar gasto | Campos en body |
| DELETE | `/api/expenses/<id>` | Eliminar gasto | `id` (path) |

---

### Ingresos (`/api/income`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/income` | Listar ingresos | `source`, `date_from`, `date_to`, `store_id` |
| GET | `/api/income/<id>` | Obtener ingreso | `id` (path) |
| POST | `/api/income` | Crear ingreso | `source`, `description`, `amount` (req), `income_date`, `store_id`, `reference_id`, `notes` |
| PUT | `/api/income/<id>` | Actualizar ingreso | Campos en body |
| DELETE | `/api/income/<id>` | Eliminar ingreso | `id` (path) |

---

### Dashboard (`/api/dashboard`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/dashboard/summary` | Resumen financiero | `date_from`, `date_to` (ISO, default: mes actual) |
| GET | `/api/dashboard/sales-by-store` | Ventas por tienda | `date_from`, `date_to` |
| GET | `/api/dashboard/monthly-trend` | Tendencia mensual | `months` (int, default: 6) |
| GET | `/api/dashboard/inventory-status` | Estado del inventario | `threshold` (int, default: 5) |

#### Respuesta de `/api/dashboard/summary`
```json
{
  "total_store_sales": 15000.00,
  "total_expenses": 5000.00,
  "total_income": 2000.00,
  "net_profit": 12000.00,
  "sale_count": 45,
  "date_from": "2026-03-01",
  "date_to": "2026-03-16"
}
```

> `net_profit = total_store_sales + total_income - total_expenses`

#### Respuesta de `/api/dashboard/inventory-status`
```json
{
  "total_items": 150,
  "low_stock_count": 8,
  "out_of_stock_count": 3,
  "low_stock_items": [
    {
      "id": 42,
      "product_name": "Camiseta DHART",
      "quantity_remaining": 2,
      "store_name": "Tienda Centro"
    }
  ]
}
```

---

### WooCommerce (`/api/woocommerce`)

| Metodo | Ruta | Descripcion | Parametros |
|---|---|---|---|
| GET | `/api/woocommerce/products` | Listar productos WC | `per_page` (20), `page` (1), `search` |
| GET | `/api/woocommerce/products/<id>` | Detalle producto WC | `id` (path) |

---

## Servicios

### DashboardService
Metodos estaticos para calculos de analiticas:

| Metodo | Descripcion |
|---|---|
| `get_summary(date_from, date_to)` | Resumen financiero del periodo |
| `get_sales_by_store(date_from, date_to)` | Desglose de ventas por tienda |
| `get_monthly_trend(months)` | Tendencia historica mensual |
| `get_inventory_status(threshold)` | Estado de salud del inventario |

### WooCommerceService
Cliente HTTP para la API de WooCommerce:

| Metodo | Descripcion |
|---|---|
| `get_products(params)` | Obtener productos |
| `get_product(product_id)` | Obtener un producto |
| `get_orders(params)` | Obtener ordenes |

Autenticacion: Basic Auth con `consumer_key` y `consumer_secret`.

---

## Logica de Negocio Importante

### Venta -> Ingreso Automatico
Al crear una venta (`POST /api/sales`), se genera automaticamente un registro de ingreso:
```
Income(
  source='venta_tienda',
  description='Venta en tienda: {product_name}',
  amount=total_price,
  store_id=store_id,
  reference_id='sale_{sale_id}'
)
```

### Venta -> Descuento de Inventario
Si la venta incluye `inventory_id`, se descuenta `quantity_remaining` del item de inventario correspondiente.

### Eliminacion de Venta
Al eliminar una venta:
1. Se restaura `quantity_remaining` en el inventario (si aplica)
2. Se elimina el registro de ingreso vinculado (por `reference_id`)

### Eliminacion de Envio
Al eliminar un envio, se eliminan **todos** los items de inventario (`StoreInventory`) asociados.

### Desactivacion de Tienda
`DELETE /api/stores/<id>` no elimina la tienda, solo cambia `is_active=False`.

---

## Comandos de Desarrollo

```bash
# Crear entorno virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# Ejecutar en desarrollo (puerto 5000)
python run.py

# Ejecutar en produccion
gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app()"
```

### Migraciones de Base de Datos

```bash
# Inicializar migraciones (solo primera vez)
flask db init

# Crear migracion despues de cambiar modelos
flask db migrate -m "descripcion del cambio"

# Aplicar migraciones
flask db upgrade

# Revertir ultima migracion
flask db downgrade
```

---

## Codigos de Respuesta HTTP

| Codigo | Significado | Uso |
|---|---|---|
| 200 | OK | GET exitoso, PUT exitoso |
| 201 | Created | POST exitoso |
| 400 | Bad Request | Faltan campos requeridos o datos invalidos |
| 401 | Unauthorized | API key faltante o invalida |
| 404 | Not Found | Recurso no encontrado |
| 500 | Server Error | Error interno del servidor |

---

## Diagrama de Relaciones

```
┌──────────┐
│  Store   │
└────┬─────┘
     │ 1:N
     ├──────────────┬───────────────┬──────────────┬──────────────┐
     │              │               │              │              │
┌────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐  ┌────▼─────┐  ┌────▼─────┐
│ Shipment │  │ StoreSale │  │  Expense  │  │  Income  │  │StoreInv. │
└────┬─────┘  └───────────┘  └───────────┘  └──────────┘  └──────────┘
     │ 1:N                                                      ▲
     │                                                          │
     └──────────────────────────────────────────────────────────┘
                        (shipment_id FK)
```

- **Store** es la entidad central, todas las demas dependen de ella
- **Shipment** agrupa multiples **StoreInventory** items
- **StoreSale** puede vincularse a **StoreInventory** y genera **Income** automaticamente
