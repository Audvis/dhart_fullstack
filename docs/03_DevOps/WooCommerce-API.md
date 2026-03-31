# Endpoints y Optimizacion de la API de WooCommerce

**Fecha de referencia:** 2025-10-26

---

## Endpoints Principales de WooCommerce

Base URL:

```
https://tusitio.com/wp-json/wc/v3/
```

### Productos

| Descripcion                                     | Endpoint                                   | Metodos          |
| ----------------------------------------------- | ------------------------------------------ | ---------------- |
| Listar / crear productos                        | `/products`                                | GET, POST        |
| Ver / actualizar / eliminar producto especifico | `/products/{id}`                           | GET, PUT, DELETE |
| Variaciones de producto                         | `/products/{id}/variations`                | GET, POST        |
| Variacion especifica                            | `/products/{id}/variations/{variation_id}` | GET, PUT, DELETE |
| Categorias                                      | `/products/categories`                     | GET, POST        |
| Etiquetas                                       | `/products/tags`                           | GET, POST        |
| Atributos                                       | `/products/attributes`                     | GET, POST        |
| Revisiones                                      | `/products/reviews`                        | GET, POST        |

### Pedidos

| Descripcion            | Endpoint               | Metodos          |
| ---------------------- | ---------------------- | ---------------- |
| Listar / crear pedidos | `/orders`              | GET, POST        |
| Pedido especifico      | `/orders/{id}`         | GET, PUT, DELETE |
| Notas del pedido       | `/orders/{id}/notes`   | GET, POST        |
| Reembolsos             | `/orders/{id}/refunds` | GET, POST        |

### Clientes

| Descripcion             | Endpoint          | Metodos          |
| ----------------------- | ----------------- | ---------------- |
| Listar / crear clientes | `/customers`      | GET, POST        |
| Cliente especifico      | `/customers/{id}` | GET, PUT, DELETE |

### Cupones

| Descripcion            | Endpoint        | Metodos          |
| ---------------------- | --------------- | ---------------- |
| Listar / crear cupones | `/coupons`      | GET, POST        |
| Cupon especifico       | `/coupons/{id}` | GET, PUT, DELETE |

### Envios

| Descripcion     | Endpoint            | Metodos   |
| --------------- | ------------------- | --------- |
| Zonas de envio  | `/shipping/zones`   | GET, POST |
| Clases de envio | `/shipping/classes` | GET, POST |

### Pagos

| Descripcion         | Endpoint                 | Metodos  |
| ------------------- | ------------------------ | -------- |
| Pasarelas de pago   | `/payment_gateways`      | GET      |
| Pasarela especifica | `/payment_gateways/{id}` | GET, PUT |

### Reportes

| Descripcion        | Endpoint         | Metodos |
| ------------------ | ---------------- | ------- |
| Reportes generales | `/reports`       | GET     |
| Reporte de ventas  | `/reports/sales` | GET     |

### Webhooks

| Descripcion             | Endpoint         | Metodos          |
| ----------------------- | ---------------- | ---------------- |
| Listar / crear webhooks | `/webhooks`      | GET, POST        |
| Webhook especifico      | `/webhooks/{id}` | GET, PUT, DELETE |

### Configuracion y Estado

| Descripcion           | Endpoint         | Metodos |
| --------------------- | ---------------- | ------- |
| Configuracion general | `/settings`      | GET     |
| Estado del sistema    | `/system_status` | GET     |

---

## Autenticacion

Puedes usar **Basic Auth** o **OAuth1.0a**, por ejemplo:

```
GET /wp-json/wc/v3/products?consumer_key=ck_xxx&consumer_secret=cs_xxx
```

O via headers:

```
Authorization: Basic base64_encode("ck_xxx:cs_xxx")
```

---

## Optimizacion de la Informacion Devuelta

WooCommerce devuelve muchos campos por producto.
Puedes reducirlos usando el parametro `_fields` (de WordPress REST API).

### Incluir solo ciertos campos

```bash
GET /wp-json/wc/v3/products?_fields=id,name,price
```

**Ejemplo de respuesta:**

```json
[
  { "id": 12, "name": "Maceta Geometrica", "price": "350" },
  { "id": 15, "name": "Llavero Camara 3D", "price": "120" }
]
```

### Excluir campos pesados

```bash
GET /wp-json/wc/v3/products?_fields=-meta_data,-images,-attributes
```

### Combinar filtros

```bash
GET /wp-json/wc/v3/products?per_page=10&_fields=id,name,price,images
```

---

## Campos pesados que conviene excluir

| Campo         | Descripcion                        | Motivo                                 |
| ------------- | ---------------------------------- | -------------------------------------- |
| `meta_data`   | Datos personalizados y extensiones | Muy grande y casi siempre innecesario  |
| `attributes`  | Tallas, colores, etc.              | Puede ser muy extenso                  |
| `variations`  | Variantes de producto              | Carga adicional si no usas variaciones |
| `related_ids` | Productos relacionados             | No siempre necesarios                  |
| `images`      | URLs y metadatos de imagenes       | Reduce el tamano si no las necesitas   |

---

## Ejemplo con fetch (JavaScript)

```js
const response = await fetch('https://tusitio.com/wp-json/wc/v3/products?_fields=id,name,price', {
  headers: {
    Authorization: 'Basic ' + btoa('ck_xxx:cs_xxx'),
  },
});
const productos = await response.json();
```

---

## Resumen rapido

| Necesitas                     | Solucion                             |
| ----------------------------- | ------------------------------------ |
| Solo algunos campos           | `?_fields=id,name,price`             |
| Excluir campos pesados        | `?_fields=-meta_data,-images`        |
| Menos datos + menos productos | `?per_page=10&_fields=id,name,price` |
