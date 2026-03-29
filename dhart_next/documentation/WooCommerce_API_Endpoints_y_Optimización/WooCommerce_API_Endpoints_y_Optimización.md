# 🛒 Endpoints y Optimización de la API de WooCommerce

**Fecha:** 2025-10-26

---

## 📘 Endpoints Principales de WooCommerce

Base URL:

```
https://tusitio.com/wp-json/wc/v3/
```

### 📦 Productos

| Descripción                                     | Endpoint                                   | Métodos          |
| ----------------------------------------------- | ------------------------------------------ | ---------------- |
| Listar / crear productos                        | `/products`                                | GET, POST        |
| Ver / actualizar / eliminar producto específico | `/products/{id}`                           | GET, PUT, DELETE |
| Variaciones de producto                         | `/products/{id}/variations`                | GET, POST        |
| Variación específica                            | `/products/{id}/variations/{variation_id}` | GET, PUT, DELETE |
| Categorías                                      | `/products/categories`                     | GET, POST        |
| Etiquetas                                       | `/products/tags`                           | GET, POST        |
| Atributos                                       | `/products/attributes`                     | GET, POST        |
| Revisiones                                      | `/products/reviews`                        | GET, POST        |

### 🧾 Pedidos

| Descripción            | Endpoint               | Métodos          |
| ---------------------- | ---------------------- | ---------------- |
| Listar / crear pedidos | `/orders`              | GET, POST        |
| Pedido específico      | `/orders/{id}`         | GET, PUT, DELETE |
| Notas del pedido       | `/orders/{id}/notes`   | GET, POST        |
| Reembolsos             | `/orders/{id}/refunds` | GET, POST        |

### 👤 Clientes

| Descripción             | Endpoint          | Métodos          |
| ----------------------- | ----------------- | ---------------- |
| Listar / crear clientes | `/customers`      | GET, POST        |
| Cliente específico      | `/customers/{id}` | GET, PUT, DELETE |

### 🎟️ Cupones

| Descripción            | Endpoint        | Métodos          |
| ---------------------- | --------------- | ---------------- |
| Listar / crear cupones | `/coupons`      | GET, POST        |
| Cupón específico       | `/coupons/{id}` | GET, PUT, DELETE |

### 🚚 Envíos

| Descripción     | Endpoint            | Métodos   |
| --------------- | ------------------- | --------- |
| Zonas de envío  | `/shipping/zones`   | GET, POST |
| Clases de envío | `/shipping/classes` | GET, POST |

### 💳 Pagos

| Descripción         | Endpoint                 | Métodos  |
| ------------------- | ------------------------ | -------- |
| Pasarelas de pago   | `/payment_gateways`      | GET      |
| Pasarela específica | `/payment_gateways/{id}` | GET, PUT |

### 📈 Reportes

| Descripción        | Endpoint         | Métodos |
| ------------------ | ---------------- | ------- |
| Reportes generales | `/reports`       | GET     |
| Reporte de ventas  | `/reports/sales` | GET     |

### 🔔 Webhooks

| Descripción             | Endpoint         | Métodos          |
| ----------------------- | ---------------- | ---------------- |
| Listar / crear webhooks | `/webhooks`      | GET, POST        |
| Webhook específico      | `/webhooks/{id}` | GET, PUT, DELETE |

### ⚙️ Configuración y Estado

| Descripción           | Endpoint         | Métodos |
| --------------------- | ---------------- | ------- |
| Configuración general | `/settings`      | GET     |
| Estado del sistema    | `/system_status` | GET     |

---

## ⚙️ Autenticación

Puedes usar **Basic Auth** o **OAuth1.0a**, por ejemplo:

```
GET /wp-json/wc/v3/products?consumer_key=ck_xxx&consumer_secret=cs_xxx
```

O vía headers:

```
Authorization: Basic base64_encode("ck_xxx:cs_xxx")
```

---

## ⚡ Optimización de la Información Devuelta

WooCommerce devuelve muchos campos por producto.  
Puedes reducirlos usando el parámetro `_fields` (de WordPress REST API).

### 🔹 Incluir solo ciertos campos

```bash
GET /wp-json/wc/v3/products?_fields=id,name,price
```

**Ejemplo de respuesta:**

```json
[
  { "id": 12, "name": "Maceta Geométrica", "price": "350" },
  { "id": 15, "name": "Llavero Cámara 3D", "price": "120" }
]
```

### 🔹 Excluir campos pesados

```bash
GET /wp-json/wc/v3/products?_fields=-meta_data,-images,-attributes
```

### 🔹 Combinar filtros

```bash
GET /wp-json/wc/v3/products?per_page=10&_fields=id,name,price,images
```

---

## 🧠 Campos pesados que conviene excluir

| Campo         | Descripción                        | Motivo                                 |
| ------------- | ---------------------------------- | -------------------------------------- |
| `meta_data`   | Datos personalizados y extensiones | Muy grande y casi siempre innecesario  |
| `attributes`  | Tallas, colores, etc.              | Puede ser muy extenso                  |
| `variations`  | Variantes de producto              | Carga adicional si no usas variaciones |
| `related_ids` | Productos relacionados             | No siempre necesarios                  |
| `images`      | URLs y metadatos de imágenes       | Reduce el tamaño si no las necesitas   |

---

## 🧩 Ejemplo con `fetch` (JavaScript)

```js
const response = await fetch('https://tusitio.com/wp-json/wc/v3/products?_fields=id,name,price', {
  headers: {
    Authorization: 'Basic ' + btoa('ck_xxx:cs_xxx'),
  },
});
const productos = await response.json();
console.log(productos);
```

---

## ✅ Resumen rápido

| Necesitas                     | Solución                             |
| ----------------------------- | ------------------------------------ |
| Solo algunos campos           | `?_fields=id,name,price`             |
| Excluir campos pesados        | `?_fields=-meta_data,-images`        |
| Menos datos + menos productos | `?per_page=10&_fields=id,name,price` |

---
