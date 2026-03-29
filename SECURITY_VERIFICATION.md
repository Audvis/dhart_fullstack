# Verificacion de Seguridad - DHART 11:11

Guia paso a paso para verificar que todas las protecciones de seguridad funcionan correctamente.

---

## Indice

1. [Prerequisitos](#prerequisitos)
2. [Verificacion en desarrollo](#verificacion-en-desarrollo)
3. [Checklist pre-deploy](#checklist-pre-deploy)
4. [Verificacion en produccion](#verificacion-en-produccion)

---

## Prerequisitos

### Variables de entorno necesarias

**Frontend** (`dhart_next/.env.local`):
```env
JWT_SECRET=<generar con: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
JWT_ACCESS_TTL=900
JWT_REFRESH_TTL=604800
FLASK_API_KEY=<tu_api_key>
WOOCOMMERCE_CONSUMER_KEY=<tu_consumer_key>
WOOCOMMERCE_CONSUMER_SECRET=<tu_consumer_secret>
```

**Backend** (`dhart_back/.env`):
```env
FLASK_API_KEY=<mismo valor que en frontend>
FLASK_DEBUG=false
WOOCOMMERCE_WEBHOOK_SECRET=<generar con: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
CORS_ORIGINS=http://localhost:3000
```

### Levantar servicios

```bash
.\start.ps1
```

Verificar que ambos esten corriendo:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

## Verificacion en desarrollo

### 1. Autenticacion JWT

#### 1.1 Login

Abrir consola del navegador en http://localhost:3000 y ejecutar:

```javascript
const res = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username: 'tu_usuario', password: 'tu_password' })
});
const data = await res.json();
console.log('Status:', res.status);
console.log('Access token:', data.accessToken);
console.log('User:', data.user);
```

**Esperado:**
- Status: 200
- `accessToken` empieza con `eyJ`
- `user` contiene id, username, email, roles

#### 1.2 Cookie httpOnly

```javascript
console.log('Cookies visibles:', document.cookie);
```

**Esperado:** La cookie `dhart_refresh_token` NO aparece (es httpOnly, invisible a JavaScript). Verificar que SI existe en DevTools > Application > Cookies > localhost.

#### 1.3 Verificar token con /api/auth/me

```javascript
const me = await fetch('/api/auth/me', {
  headers: { 'Authorization': `Bearer ${data.accessToken}` }
});
console.log('Status:', me.status);
console.log('User:', await me.json());
```

**Esperado:**
- Status: 200
- Retorna `{ id, username, email, roles }`

#### 1.4 Token invalido rechazado

```javascript
const bad = await fetch('/api/auth/me', {
  headers: { 'Authorization': 'Bearer token_falso_123' }
});
console.log('Status token invalido:', bad.status);
```

**Esperado:** Status 401

#### 1.5 Refresh token

```javascript
const refresh = await fetch('/api/auth/refresh', {
  method: 'POST',
  credentials: 'include'
});
const refreshData = await refresh.json();
console.log('Status:', refresh.status);
console.log('Nuevo access token:', refreshData.accessToken);
```

**Esperado:**
- Status: 200
- Nuevo `accessToken` diferente al anterior

#### 1.6 Logout

```javascript
const logout = await fetch('/api/auth/logout', {
  method: 'POST',
  credentials: 'include'
});
console.log('Logout status:', logout.status);
```

**Esperado:** Status 200

#### 1.7 Refresh despues de logout (debe fallar)

```javascript
const fail = await fetch('/api/auth/refresh', {
  method: 'POST',
  credentials: 'include'
});
console.log('Refresh post-logout:', fail.status);
```

**Esperado:** Status 401

---

### 2. Login desde la UI

| Paso | Accion | Resultado esperado |
|------|--------|--------------------|
| 2.1 | Ir a `/auth` e iniciar sesion | Redirige al home, navbar muestra usuario |
| 2.2 | DevTools > Application > Cookies | Cookie `dhart_refresh_token` presente |
| 2.3 | Navegar a ruta admin | Panel admin carga sin pedir login |
| 2.4 | Recargar pagina (F5) | Sigue logueado (refresh silencioso) |
| 2.5 | Cerrar sesion | Cookie desaparece, navbar muestra boton login |
| 2.6 | Navegar a ruta admin | Redirige a login |

---

### 3. Rate Limiting

#### 3.1 Login (5 intentos / 15 minutos)

```javascript
for (let i = 1; i <= 6; i++) {
  const r = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'wrong', password: 'wrong' })
  });
  console.log(`Intento ${i}: ${r.status}`);
}
```

**Esperado:**
- Intentos 1-5: Status 401 (credenciales invalidas)
- Intento 6: Status 429 (Too many attempts)

#### 3.2 Register (3 intentos / 1 hora)

```javascript
for (let i = 1; i <= 4; i++) {
  const r = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: `test${i}`, email: `test${i}@test.com`, password: 'TestPass123!' })
  });
  console.log(`Register ${i}: ${r.status}`);
}
```

**Esperado:**
- Intentos 1-3: Status 200 o 400 (depende de validacion WooCommerce)
- Intento 4: Status 429

> **Nota:** Despues de probar rate limiting, reiniciar el servidor Next.js para limpiar los contadores in-memory.

---

### 4. Validacion de Inputs

#### 4.1 SSRF / Path traversal

```javascript
const ssrf = await fetch('/api/admin/dashboard/../../secrets');
console.log('SSRF blocked:', ssrf.status);
```

**Esperado:** Status 400 (Invalid path)

#### 4.2 Product ID invalido

```javascript
const badId = await fetch('/api/products/abc');
console.log('Bad product ID:', badId.status);

const negId = await fetch('/api/products/-1');
console.log('Negative product ID:', negId.status);
```

**Esperado:** Status 400 en ambos

#### 4.3 Slug malicioso

```javascript
const badSlug = await fetch('/api/posts/<script>alert(1)</script>');
console.log('XSS slug:', badSlug.status);
```

**Esperado:** Status 400

#### 4.4 Body size limit (admin routes)

```javascript
// Generar body de 2MB
const bigBody = JSON.stringify({ name: 'x'.repeat(2 * 1024 * 1024) });
const big = await fetch('/api/admin/stores', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer tu_access_token'
  },
  body: bigBody
});
console.log('Body too large:', big.status);
```

**Esperado:** Status 413

---

### 5. XSS Protection

#### 5.1 Verificar titulos de blog

1. Ir a `/blog`
2. Inspeccionar un titulo de post con DevTools (click derecho > Inspect)
3. El titulo debe estar como texto plano dentro de un tag, NO dentro de `dangerouslySetInnerHTML`

#### 5.2 Verificar CSP headers

```javascript
// En la consola del navegador
const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
console.log('CSP:', csp?.content || 'Check response headers');
```

O en DevTools > Network > seleccionar la pagina > Response Headers:
- `Content-Security-Policy` NO debe contener `unsafe-eval`
- Debe contener `upgrade-insecure-requests`

---

### 6. WooCommerce Basic Auth

```javascript
const products = await fetch('/api/products');
const data = await products.json();
console.log('Status:', products.status);
console.log('Productos:', data.length);
```

**Esperado:**
- Status: 200
- Retorna array de productos

Si da error, las credenciales Basic Auth no funcionan. Verificar `WOOCOMMERCE_CONSUMER_KEY` y `WOOCOMMERCE_CONSUMER_SECRET` en `.env.local`.

---

### 7. Webhook de Pagos

Ejecutar en terminal (Git Bash o similar):

#### 7.1 Firma correcta

```bash
SECRET="tu_webhook_secret"
BODY='{"id": 99999, "status": "completed"}'
SIG=$(echo -n "$BODY" | openssl dgst -sha256 -hmac "$SECRET" -binary | base64)

curl -X POST http://localhost:5000/api/credits/webhook \
  -H "Content-Type: application/json" \
  -H "X-API-Key: tu_flask_api_key" \
  -H "X-WC-Webhook-Signature: $SIG" \
  -d "$BODY"
```

**Esperado:** `{"message": "No pending purchase found"}` con status 200 (firma valida, pero no hay compra pendiente)

#### 7.2 Firma incorrecta

```bash
curl -X POST http://localhost:5000/api/credits/webhook \
  -H "Content-Type: application/json" \
  -H "X-API-Key: tu_flask_api_key" \
  -H "X-WC-Webhook-Signature: firma_falsa_123" \
  -d '{"id": 99999, "status": "completed"}'
```

**Esperado:** Status 401 `{"error": "Invalid signature"}`

#### 7.3 Sin API key

```bash
curl -X POST http://localhost:5000/api/credits/webhook \
  -H "Content-Type: application/json" \
  -d '{"id": 99999, "status": "completed"}'
```

**Esperado:** Status 401 (API key requerida)

---

### 8. Backend - Validacion de Inputs

#### 8.1 Fecha invalida

```bash
curl "http://localhost:5000/api/sales?date_from=invalid" \
  -H "X-API-Key: tu_flask_api_key"
```

**Esperado:** Status 400 `{"error": "Formato de fecha invalido..."}`

#### 8.2 String demasiado largo

```bash
curl -X POST http://localhost:5000/api/stores \
  -H "Content-Type: application/json" \
  -H "X-API-Key: tu_flask_api_key" \
  -d "{\"name\": \"$(python -c "print('a' * 300)")\"}"
```

**Esperado:** Status 400 (name excede 255 chars)

#### 8.3 Debug mode desactivado

```bash
curl http://localhost:5000/ruta_que_no_existe
```

**Esperado:** Retorna JSON de error generico, NO el debugger interactivo de Werkzeug.

---

### 9. CORS

```bash
curl -X OPTIONS http://localhost:5000/api/stores \
  -H "Origin: https://sitio-malicioso.com" \
  -H "Access-Control-Request-Method: GET" -v 2>&1 | grep -i "access-control"
```

**Esperado:** NO debe incluir `Access-Control-Allow-Origin: https://sitio-malicioso.com`

---

## Checklist pre-deploy

```
VARIABLES DE ENTORNO
[ ] JWT_SECRET: generado con crypto, min 64 hex chars, DIFERENTE al de dev
[ ] FLASK_API_KEY: valor real, no 'dev-key'
[ ] FLASK_DEBUG: false (o sin configurar)
[ ] WOOCOMMERCE_WEBHOOK_SECRET: mismo valor en .env y WooCommerce admin
[ ] CORS_ORIGINS: solo tu dominio HTTPS (ej: https://dhart1111.com)
[ ] DATABASE_URL: apunta a PostgreSQL de produccion
[ ] NODE_ENV: production

WOOCOMMERCE
[ ] Webhook configurado con tema "Order updated", URL de tu backend, y el secret
[ ] Consumer key y secret correctos

SEGURIDAD
[ ] .env y .env.local NO estan en git (verificar con: git status)
[ ] HTTPS habilitado en el dominio
[ ] DNS apunta correctamente
```

---

## Verificacion en produccion

### Post-deploy inmediato

| # | Prueba | Como verificar | Esperado |
|---|--------|---------------|----------|
| 1 | Login | Iniciar sesion desde la UI | Funciona, redirige correctamente |
| 2 | Persistencia | Recargar pagina despues de login | Sigue logueado |
| 3 | Admin | Navegar al panel admin | Carga sin errores |
| 4 | Productos | Ir a `/shop` | Productos se muestran |
| 5 | Blog | Ir a `/blog` | Posts cargan, titulos sin HTML raw |
| 6 | Logout | Cerrar sesion | Cookie se borra, redirige a login |
| 7 | Proteccion admin | Acceder a ruta admin sin login | Redirige a login |

### Security headers

Verificar con curl:

```bash
curl -I https://tu-dominio.com
```

| Header | Valor esperado |
|--------|---------------|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Content-Security-Policy` | Presente, sin `unsafe-eval` |

O usar https://securityheaders.com para escaneo completo.

### Webhook (compra real de prueba)

1. Crear un producto de creditos de prueba en WooCommerce (precio minimo)
2. Realizar la compra como usuario de prueba
3. Marcar la orden como "Completed" en WooCommerce
4. Verificar que los creditos se acreditaron en la cuenta del usuario
5. Verificar en los logs del backend que no hay errores de firma

### Rate limiting

Desde otra red/IP (no tu IP habitual):

```bash
for i in {1..6}; do
  echo "Intento $i: $(curl -s -o /dev/null -w '%{http_code}' \
    -X POST https://tu-dominio.com/api/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"username":"wrong","password":"wrong"}')"
done
```

**Esperado:** 401, 401, 401, 401, 401, 429

### Monitoreo post-deploy (primeras 24-48 horas)

- Revisar logs del servidor para errores 500 inesperados
- Verificar que usuarios existentes pueden loguearse (soporte dual Base64/JWT)
- Monitorear que el refresh token funciona (usuarios no pierden sesion)
- Verificar que las compras/pagos procesan correctamente

---

## Troubleshooting

| Problema | Causa probable | Solucion |
|----------|---------------|----------|
| Login retorna 500 | `JWT_SECRET` no configurado | Verificar `.env.local` |
| Refresh retorna 401 siempre | Cookie no se envia | Verificar que `credentials: 'include'` esta en fetch |
| Productos no cargan | WooCommerce Basic Auth fallo | Verificar consumer key/secret |
| Admin da 401 con JWT valido | Middleware no reconoce token | Verificar que `JWT_SECRET` es el mismo en todos los env |
| Webhook retorna 500 | `WOOCOMMERCE_WEBHOOK_SECRET` no configurado | Agregar a `.env` del backend |
| Webhook retorna 401 | Secret no coincide | Verificar que es el mismo en WooCommerce y `.env` |
| Rate limit activo en dev | Contadores no se limpiaron | Reiniciar servidor Next.js |
| Usuarios existentes no pueden entrar | Fallback Base64 no funciona | Verificar que middleware tiene soporte dual |
