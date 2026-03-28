# Auditoria de Seguridad - DHART 11:11

**Fecha:** 2026-03-28
**Alcance:** Frontend (Next.js), Backend (Flask), API Proxy Layer, Middleware

---

## Resumen Ejecutivo

Se identificaron **42 vulnerabilidades** en total:
- **8 CRITICAS** - Requieren atencion inmediata
- **14 ALTAS** - Resolver en menos de 1 semana
- **13 MEDIAS** - Resolver en menos de 1 mes
- **7 BAJAS** - Mejoras recomendadas

La aplicacion tiene vulnerabilidades fundamentales en autenticacion y autorizacion que deben resolverse antes de un despliegue en produccion.

---

## VULNERABILIDADES CRITICAS

### C1. Token de autenticacion inseguro (Base64)
**Severidad:** CRITICA | **Componente:** Frontend

**Archivos:**
- `dhart_next/src/modules/auth/services/auth_service.ts` (linea 56)
- `dhart_next/middleware.ts` (lineas 26-32)

**Descripcion:** El token de autenticacion es simplemente `btoa(username:password)` - Base64 NO es encriptacion, es trivialmente reversible. Cualquier atacante que intercepte el token obtiene las credenciales en texto plano.

```typescript
// auth_service.ts - asi se crea el token
const token = btoa(`${credentials.username}:${credentials.password}`);

// middleware.ts - asi se decodifica
const decoded = atob(token);
```

**Impacto:** Compromiso total de cuentas de usuario.

**Recomendacion:** Implementar JWT firmados del lado del servidor con expiracion. Usar refresh tokens con rotacion.

---

### C2. Token almacenado en localStorage
**Severidad:** CRITICA | **Componente:** Frontend

**Archivo:** `dhart_next/src/modules/auth/store/authStore.ts` (lineas 130-138)

**Descripcion:** El token (que contiene credenciales en Base64) se persiste en localStorage via Zustand. localStorage es accesible por cualquier JavaScript en la pagina.

**Impacto:** Un ataque XSS permite robar credenciales de todos los usuarios afectados. No hay expiracion de token.

**Recomendacion:** Usar cookies httpOnly, Secure, SameSite=Strict. Nunca almacenar credenciales en localStorage.

---

### C3. Suplantacion de identidad via header X-WP-User-Id
**Severidad:** CRITICA | **Componente:** Backend

**Archivo:** `dhart_back/app/api/auth.py` (lineas 18-25)

**Descripcion:** El backend confia ciegamente en el header `X-WP-User-Id` sin verificar que pertenece al usuario autenticado. Un atacante puede cambiar este header para acceder a la wallet, creditos, sesiones de juego y lecturas de cualquier usuario.

```python
raw = request.headers.get('X-WP-User-Id')
wp_user_id = int(raw)  # Sin verificacion de identidad
```

**Impacto:** Escalacion horizontal de privilegios. Acceso a datos y recursos de cualquier usuario.

**Recomendacion:** Validar el User ID contra un token JWT verificado del lado del servidor.

---

### C4. Webhook de pagos sin verificacion de firma
**Severidad:** CRITICA | **Componente:** Backend

**Archivo:** `dhart_back/app/api/credit_purchases.py` (lineas 86-117)

**Descripcion:** El endpoint `/api/credits/webhook` no tiene autenticacion (`@require_api_key` ausente), no verifica la firma HMAC de WooCommerce, y no tiene proteccion contra replay attacks.

**Impacto:** Un atacante puede enviar POST al webhook con un order_id valido y obtener creditos gratis ilimitados.

**Recomendacion:**
- Implementar verificacion de firma HMAC-SHA256 de WooCommerce
- Agregar `@require_api_key` o validacion de webhook secret
- Implementar idempotencia (no procesar el mismo webhook dos veces)

---

### C5. Ruta admin WooCommerce sin autenticacion
**Severidad:** CRITICA | **Componente:** Frontend API

**Archivo:** `dhart_next/app/api/admin/woocommerce/[...path]/route.ts`

**Descripcion:** Este endpoint proxy NO verifica que el usuario sea admin. Solo pasa el `FLASK_API_KEY`, permitiendo acceso no autenticado a datos admin de WooCommerce.

**Impacto:** Cualquier usuario puede acceder a endpoints administrativos de WooCommerce.

**Recomendacion:** Agregar verificacion de autenticacion y rol admin antes de procesar la peticion.

---

### C6. SSRF en rutas admin con path dinamico
**Severidad:** CRITICA | **Componente:** Frontend API

**Archivos:**
- `dhart_next/app/api/admin/dashboard/[...path]/route.ts` (linea 13)
- `dhart_next/app/api/admin/woocommerce/[...path]/route.ts` (linea 13)
- `dhart_next/app/api/user/[...path]/route.ts` (lineas 59-61)

**Descripcion:** Los parametros de path se concatenan directamente en la URL del backend sin validacion:
```typescript
const url = `${FLASK_API_URL}/api/dashboard/${path}`;
```

Un atacante podria enviar `GET /api/admin/dashboard/../../../admin/users` para acceder a endpoints no autorizados.

**Recomendacion:** Validar paths contra una whitelist de endpoints permitidos. No usar catch-all `[...path]`.

---

### C7. Credenciales WooCommerce en query parameters
**Severidad:** CRITICA | **Componente:** Frontend

**Archivo:** `dhart_next/src/lib/woocommerce.ts` (lineas 23-27)

**Descripcion:** Consumer key y secret se envian como query parameters en cada peticion a WooCommerce. Los query params se registran en logs del servidor, historial del navegador, cache, y headers Referer.

```typescript
const urlParams = new URLSearchParams({
  consumer_key: CONSUMER_KEY,
  consumer_secret: CONSUMER_SECRET,
});
```

**Recomendacion:** Usar HTTP Basic Auth en headers:
```typescript
headers: { 'Authorization': `Basic ${btoa(`${CONSUMER_KEY}:${CONSUMER_SECRET}`)}` }
```

---

### C8. API key con valor por defecto hardcodeado
**Severidad:** CRITICA | **Componente:** Backend

**Archivo:** `dhart_back/app/config.py`

**Descripcion:** `FLASK_API_KEY` tiene fallback a `'dev-key'`. Si la variable de entorno no esta configurada, cualquiera puede autenticarse con `X-API-Key: dev-key`.

**Recomendacion:** Eliminar el valor por defecto. Fallar si la variable no existe en produccion.

---

## VULNERABILIDADES ALTAS

### A1. Sin rate limiting en endpoints de autenticacion
**Archivos:** `dhart_next/app/api/auth/login/route.ts`, `register/route.ts`

No hay proteccion contra brute force. Un atacante puede probar miles de credenciales por minuto.

**Recomendacion:** Limitar a 5 intentos por IP cada 15 minutos en login, 3 registros por hora por IP.

---

### A2. dangerouslySetInnerHTML sin sanitizar en titulos
**Archivos:**
- `dhart_next/app/product/[id]/page.tsx` (lineas 192, 267)
- `dhart_next/src/modules/blog/components/BlogPostDetail.tsx` (linea 51)
- `dhart_next/src/modules/blog/components/BlogPageContent.tsx` (linea 132)
- `dhart_next/src/modules/blog/components/BlogPostCard.tsx` (linea 60)
- `dhart_next/src/modules/pages/components/WordPressPageContent.tsx` (linea 25)

Solo el contenido de los posts usa `sanitizeGutenbergHTML()`. Los titulos usan `dangerouslySetInnerHTML` directamente sin sanitizar.

**Recomendacion:** Sanitizar todos los usos de `dangerouslySetInnerHTML`, o usar `textContent` para titulos.

---

### A3. Debug mode habilitado en produccion
**Archivo:** `dhart_back/run.py` (linea 6)

```python
app.run(debug=True, port=5000)
```

El debugger interactivo de Werkzeug expone codigo fuente, variables de entorno (incluyendo API keys), y permite ejecucion de codigo.

**Recomendacion:** `debug=False` en produccion. Usar variable de entorno para controlar.

---

### A4. Fuga de informacion en respuestas de error
**Archivos:**
- `dhart_next/app/api/auth/register/route.ts` (linea 50)
- `dhart_next/app/api/orders/route.ts` (lineas 40-44)
- `dhart_back/app/api/readings.py` (linea 103)
- Multiples rutas API

Mensajes de error del backend (WooCommerce, Flask, WordPress) se reenvian al cliente, revelando detalles de infraestructura.

**Recomendacion:** Retornar mensajes genericos al cliente. Loguear errores detallados solo del lado del servidor.

---

### A5. Validacion de input insuficiente en endpoints del backend
**Archivos:**
- `dhart_back/app/api/stores.py` (lineas 31-45)
- `dhart_back/app/api/inventory.py` (lineas 35-80)
- `dhart_back/app/api/sales.py` (lineas 42-87)
- `dhart_back/app/api/expenses.py`, `income.py`

No hay validacion de longitud de strings, numeros negativos, precision decimal, ni caracteres especiales en los cuerpos de las peticiones POST/PUT.

---

### A6. Fechas sin validar causan errores 500
**Archivos:** `dhart_back/app/api/sales.py` (lineas 24, 26), `expenses.py` (lineas 25, 27)

```python
query = query.filter(StoreSale.sale_date >= date.fromisoformat(date_from))
```

Un formato de fecha invalido causa una excepcion no manejada que podria exponer stack traces.

---

### A7. CORS debil en el backend
**Archivo:** `dhart_back/app/__init__.py` (linea 12)

Default a `http://localhost:3000` (HTTP, no HTTPS). Sin validacion de credentials.

---

### A8. Bypass de free trial en lecturas
**Archivo:** `dhart_back/app/api/readings.py` (lineas 47-53)

Si el free trial falla, el flujo continua silenciosamente usando creditos del usuario sin confirmacion explicita.

---

### A9. Credit overflow sin validacion
**Archivo:** `dhart_back/app/services/economy_service.py` (lineas 67-82)

`add_credits` no valida que el monto sea positivo. Un monto negativo podria usarse para otorgar creditos en lugar de deducirlos.

---

### A10. Sin validacion de body en rutas admin del frontend
**Archivos:** Todos los endpoints en `dhart_next/app/api/admin/` (expenses, income, inventory, sales, stores)

Los cuerpos JSON se pasan directamente al backend sin validacion de schema.

---

### A11. Product ID y slug sin validar
**Archivos:**
- `dhart_next/app/api/products/[id]/route.ts` (lineas 14-18)
- `dhart_next/app/api/posts/[slug]/route.ts` (lineas 14-20)

Parametros dinamicos se pasan directamente a las APIs externas sin sanitizacion.

---

### A12. CSRF debil - solo verifica header Origin
**Archivo:** `dhart_next/middleware.ts` (lineas 76-95)

La proteccion CSRF solo checa el header Origin, que puede estar ausente en navegadores antiguos o extensiones de privacidad. No hay tokens CSRF reales.

---

### A13. Sin limite de tamano en request bodies
**Componente:** Frontend y Backend

No hay limite maximo en el tamano del body de las peticiones POST/PUT, lo que podria causar denegacion de servicio.

---

### A14. Paginacion permite DoS
**Archivos:** `dhart_next/app/api/posts/route.ts`, `products/route.ts`

Limite de pagina hasta 1000 con 100 items por pagina permite solicitar hasta 100,000 registros.

---

## VULNERABILIDADES MEDIAS

### M1. CSP permite unsafe-inline y unsafe-eval
**Archivo:** `dhart_next/next.config.mjs` (lineas 69-83)

`'unsafe-inline'` y `'unsafe-eval'` en script-src anulan gran parte de la proteccion XSS del CSP.

### M2. Validacion de password limitada
**Archivo:** `dhart_next/src/lib/security/validation.ts` (lineas 104-140)

Blacklist hardcodeada y pequena. No detecta patrones secuenciales. Sin limite maximo de longitud.

### M3. Open redirects en hooks de autenticacion
**Archivo:** `dhart_next/src/modules/auth/hooks/useAuth.ts` (lineas 11-37)

`redirectTo` no se valida contra una whitelist. Podria usarse para phishing.

### M4. Sin rate limiting en endpoints publicos
**Archivos:** `/api/products`, `/api/categories`, `/api/posts`, `/api/products/random`

### M5. Secretos en texto plano en .env
**Archivos:** `dhart_back/.env`, `dhart_next/.env.local`

Sin mecanismo de rotacion. Sin secrets manager.

### M6. Sin limite de rate en el backend (excepto game sessions)
**Archivo:** `dhart_back/app/api/games.py` (lineas 40-45)

Solo game sessions tiene limite (max 3 activas). El resto no tiene proteccion.

### M7. Mass assignment potencial en PUT endpoints
**Archivos:** `dhart_back/app/api/stores.py`, `inventory.py`, `sales.py`, `expenses.py`, `income.py`

Aunque actualmente se limitan los campos, el patron no previene campos sensibles futuros.

### M8. Headers de seguridad faltantes
**Archivo:** `dhart_next/next.config.mjs`

Faltan: `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy`, `upgrade-insecure-requests`.

### M9. Parametros de enteros sin validar en el backend
**Archivos:** `dhart_back/app/api/dashboard.py`, `sales.py`

`months` y `threshold` pueden ser valores extremos causando problemas de rendimiento.

### M10. Sin validacion de datos de orden/facturacion
**Archivo:** `dhart_next/app/api/orders/route.ts` (lineas 10-20)

No se valida formato de email, campos de direccion, ni precios/cantidades de line items.

### M11. Discount codes expuestos en to_dict()
**Archivo:** `dhart_back/app/models/point_redemption.py` (linea 28)

Codigos de descuento se retornan en consultas de usuario sin necesidad.

### M12. groq>=0.9.0 con version no fija
**Archivo:** `dhart_back/requirements.txt`

Constraint laxo podria traer versiones con vulnerabilidades.

### M13. console.error expone detalles en browser
**Archivos:** Multiples rutas API del frontend

Logs con detalles de error visibles en la consola del navegador.

---

## VULNERABILIDADES BAJAS

### B1. Sin cookie SameSite (si se migra a cookies)
### B2. Validacion insuficiente en actualizacion de perfil
**Archivo:** `dhart_next/app/api/auth/profile/route.ts` - No valida formato de email
### B3. .env.example expone estructura de endpoints
### B4. Manejo de errores inconsistente entre rutas
### B5. Typo en codigo: `FreeTiralLimitError` en lugar de `FreeTrialLimitError`
### B6. Sin proteccion de timeout en llamadas externas (WooCommerce, Groq)
### B7. Sin audit logging para operaciones sensibles

---

## PLAN DE ACCION PRIORIZADO

### Fase 1 - Inmediato (antes de produccion)
1. Reemplazar token Base64 por JWT firmados con expiracion
2. Verificar firma HMAC en webhook de pagos
3. Agregar autenticacion a ruta admin/woocommerce
4. Eliminar valor default de FLASK_API_KEY
5. Desactivar debug mode en produccion (`debug=False`)
6. Validar `X-WP-User-Id` contra el token de sesion

### Fase 2 - Primera semana
7. Mover credenciales WooCommerce a Basic Auth headers
8. Implementar rate limiting en endpoints de auth
9. Sanitizar todos los usos de dangerouslySetInnerHTML
10. Validar paths dinamicos en rutas admin (whitelist)
11. Agregar validacion de input en backend (fechas, numeros, strings)
12. Migrar token de localStorage a cookies httpOnly

### Fase 3 - Primer mes
13. Implementar CSRF tokens reales
14. Fortalecer CSP (eliminar unsafe-inline/unsafe-eval)
15. Agregar rate limiting global
16. Validar bodies JSON con schema (zod en frontend, marshmallow en backend)
17. Implementar secrets manager
18. Agregar headers de seguridad faltantes
19. Limitar tamano de request bodies
20. Agregar audit logging

---

## NOTAS

- La aplicacion usa SQLAlchemy ORM correctamente, lo que previene SQL injection
- El proxy layer (API Routes de Next.js) protege correctamente los secrets de WooCommerce del browser
- La sanitizacion HTML con DOMPurify para contenido de posts esta bien implementada
- El soft delete de tiendas es una buena practica
- Las cascadas de negocio (venta -> income -> inventario) estan bien implementadas
