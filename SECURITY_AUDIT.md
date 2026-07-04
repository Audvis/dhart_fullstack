# Seguridad - DHART 11:11

**Ultima actualizacion:** 2026-07-04

---

## Indice

1. [Arquitectura de seguridad](#arquitectura-de-seguridad)
2. [Autenticacion JWT](#autenticacion-jwt)
3. [Protecciones implementadas](#protecciones-implementadas)
4. [Auditoria: hallazgos y remediaciones](#auditoria-hallazgos-y-remediaciones)
5. [Variables de entorno sensibles](#variables-de-entorno-sensibles)
6. [Pendientes y mejoras futuras](#pendientes-y-mejoras-futuras)

---

## Arquitectura de seguridad

### Capas de proteccion

```
Browser
  |
  |  [CSP headers, HSTS, X-Frame-Options]
  v
Next.js Middleware (Edge Runtime)
  |  - Verificacion JWT para rutas /api/admin/*
  |  - Validacion CSRF (Origin header) para POST/PUT/DELETE/PATCH
  |  - Security headers
  v
Next.js API Routes (Server-side)
  |  - Rate limiting (in-memory)
  |  - Validacion de inputs (IDs, slugs, emails, body size)
  |  - Proxy autenticado a WooCommerce (Basic Auth headers)
  |  - Proxy autenticado a Flask (X-API-Key + X-WP-User-Id)
  |  - Errores genericos al cliente (detalles solo en server logs)
  v
Flask Backend
  |  - Decorador @require_api_key en todas las rutas
  |  - Decorador @require_user para endpoints de usuario
  |  - Validacion de inputs (longitud, tipos, rangos)
  |  - CORS restrictivo (solo HTTPS en produccion)
  |  - SQLAlchemy ORM (previene SQL injection)
  v
WordPress / WooCommerce
  |  - Fuente de verdad para usuarios y productos
  |  - Webhook con verificacion HMAC-SHA256
  v
PostgreSQL (Supabase)
```

### Principios

- **Secrets nunca llegan al browser**: WooCommerce keys, Flask API key, JWT secret solo existen server-side
- **Minimo privilegio**: cada capa solo expone lo necesario
- **Defensa en profundidad**: multiples capas de validacion (middleware + route + backend)
- **Fail secure**: errores retornan mensajes genericos, nunca detalles internos

---

## Autenticacion JWT

### Flujo completo

```
1. LOGIN
   Browser -> POST /api/auth/login { username, password }
           -> Next.js valida contra WordPress /wp-json/custom/v1/login
           <- WordPress retorna datos de usuario + roles
           <- Next.js firma JWT access token (15 min) y refresh token (7 dias)
           <- Response: { accessToken, user } + cookie httpOnly con refresh token

2. REQUESTS AUTENTICADOS
   Browser envia: Authorization: Bearer <accessToken>
           -> Middleware verifica JWT localmente (sin llamar a WordPress)
           -> Si es ruta admin: verifica rol 'administrator' en claims del JWT
           -> API Route extrae wp_user_id del claim 'sub'
           -> Pasa X-WP-User-Id a Flask

3. REFRESH (cuando access token expira o al recargar pagina)
   Browser -> POST /api/auth/refresh (cookie httpOnly se envia automatica)
           -> Next.js verifica refresh token
           <- Emite nuevo access token
   * Si refresh falla -> logout automatico

4. LOGOUT
   Browser -> POST /api/auth/logout
           <- Cookie httpOnly se borra (maxAge: 0)
           <- Zustand limpia estado en memoria
```

### Tokens

| Token | Tipo | Duracion | Almacenamiento | Contenido |
|-------|------|----------|----------------|-----------|
| Access | JWT HS256 | 15 min | Memoria (Zustand, no persiste) | sub (userId), username, email, roles, aud:"access" |
| Refresh | JWT HS256 | 7 dias | Cookie httpOnly, Secure, SameSite=Strict, Path=/api/auth | sub (userId), username, email, roles, aud:"refresh" |

### Archivos clave

| Archivo | Responsabilidad |
|---------|----------------|
| `dhart_next/src/lib/jwt.ts` | Firmar y verificar tokens (usa `jose`, Edge-compatible) |
| `dhart_next/app/api/auth/login/route.ts` | Login, genera ambos tokens |
| `dhart_next/app/api/auth/refresh/route.ts` | Emite nuevo access token via cookie |
| `dhart_next/app/api/auth/logout/route.ts` | Limpia cookie de refresh |
| `dhart_next/app/api/auth/me/route.ts` | GET, retorna datos del usuario desde JWT |
| `dhart_next/middleware.ts` | Verifica JWT en rutas admin (Edge Runtime) |
| `dhart_next/src/modules/auth/store/authStore.ts` | Estado auth en frontend, refresh silencioso |
| `dhart_next/src/modules/auth/services/auth_service.ts` | Servicios de login, refresh, logout |
| `dhart_next/app/providers.tsx` | AuthInitializer: refresh al cargar pagina |

### Migracion Base64 -> JWT

Existe soporte dual temporal. El middleware y user proxy detectan el tipo de token:
- Si empieza con `eyJ` -> JWT (nuevo)
- Si no -> Base64 legacy (fallback, valida contra WordPress)

Esto permite que sesiones existentes sigan funcionando. Despues de 2 semanas, eliminar el fallback Base64 de `middleware.ts` y `app/api/user/[...path]/route.ts`.

### Retry automatico en 401

`fetchAdminApi` en `dhart_next/src/modules/admin/services/admin_api.ts`:
1. Si recibe 401, intenta refresh del token
2. Si refresh exitoso, reintenta la peticion original
3. Si refresh falla, hace logout

---

## Protecciones implementadas

### Rate Limiting

| Endpoint | Limite | Ventana |
|----------|--------|---------|
| POST /api/auth/login | 5 intentos | 15 minutos |
| POST /api/auth/register | 3 intentos | 1 hora |

**Implementacion:** `dhart_next/src/lib/rate-limit.ts` - Map in-memory con limpieza cada 5 minutos. Key: IP del cliente via `x-forwarded-for`.

### CSRF

**Archivo:** `dhart_next/middleware.ts`

- Valida header `Origin` en peticiones POST, PUT, DELETE, PATCH
- Compara contra el host esperado (`NEXT_PUBLIC_API_BASE_URL`)
- Las cookies del refresh token usan `SameSite=Strict` como capa adicional

### XSS

| Capa | Mecanismo | Archivos |
|------|-----------|----------|
| Titulos WordPress/WooCommerce | `stripHTMLTags()` - renderiza como texto plano | `src/lib/security/sanitize.ts` |
| Contenido de posts (Gutenberg) | `sanitizeGutenbergHTML()` via DOMPurify | `src/lib/security/sanitize.ts` |
| Descripciones de producto | `sanitizeShortDescription()` via DOMPurify | `src/lib/security/sanitize.ts` |
| HTML completo | `sanitizeHTML()` via DOMPurify | `src/lib/security/sanitize.ts` |
| Inputs de usuario | Validacion en `src/lib/security/validation.ts` | validation.ts |

### Security Headers

**Archivo:** `dhart_next/next.config.mjs`

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy:
  - script-src 'self' 'unsafe-inline' googletagmanager.com clarity.ms
  - upgrade-insecure-requests
  - block-all-mixed-content
```

### Validacion de inputs

#### Frontend (Next.js API Routes)

| Validacion | Donde |
|-----------|-------|
| Product ID: regex `/^\d+$/`, > 0 | `app/api/products/[id]/route.ts` |
| Post slug: regex `/^[a-zA-Z0-9-]+$/` | `app/api/posts/[slug]/route.ts` |
| Dynamic paths: regex `/^[a-zA-Z0-9_-]+$/` por segmento, rechaza `..` | `app/api/admin/dashboard/[...path]`, `woocommerce/[...path]`, `user/[...path]` |
| Order email: regex basico | `app/api/orders/route.ts` |
| Order quantities: enteros positivos | `app/api/orders/route.ts` |
| Body size: max 1MB | Todos los admin POST/PUT routes |
| Pagination: page 1-1000, per_page 1-100 | `app/api/products/route.ts`, `posts/route.ts` |

#### Backend (Flask)

| Validacion | Donde |
|-----------|-------|
| Strings: max 255 chars | stores.py, inventory.py, sales.py |
| Numeros: positivos | inventory.py, sales.py, economy_service.py |
| Fechas: try-except en `fromisoformat()` | sales.py, expenses.py |
| Dashboard months: 1-24 | dashboard.py |
| Dashboard threshold: 1-100 | dashboard.py |
| Credit amounts: positivos, tipo numerico | economy_service.py (add/deduct points y credits) |

### Webhook de pagos

**Archivo:** `dhart_back/app/api/credit_purchases.py`

- Verificacion de firma HMAC-SHA256 (`X-WC-Webhook-Signature`)
- Secret configurable via `WOOCOMMERCE_WEBHOOK_SECRET`
- Idempotencia: ignora purchases ya completadas
- Requiere `@require_api_key`

### CORS (Backend)

**Archivo:** `dhart_back/app/__init__.py`

- En produccion: solo origenes HTTPS
- En desarrollo: permite localhost/127.0.0.1
- Configurable via `CORS_ORIGINS` env var

### Errores seguros

Todos los API routes del frontend retornan mensajes genericos al cliente:
```json
{ "error": "Failed to fetch products" }
```
Los detalles se loguean solo server-side con `console.error()`.

---

## Auditoria: hallazgos y remediaciones

**Fecha de auditoria:** 2026-03-28

### Vulnerabilidades CRITICAS (8/8 resueltas)

| ID | Vulnerabilidad | Estado | Remediacion |
|----|---------------|--------|-------------|
| C1 | Token Base64 (credenciales reversibles) | RESUELTO | JWT HS256 firmados con secret de 256+ bits |
| C2 | Token en localStorage | RESUELTO | Access token solo en memoria; refresh en cookie httpOnly |
| C3 | Spoofing X-WP-User-Id | MITIGADO | User ID ahora viene del JWT verificado; validacion de montos en economy service |
| C4 | Webhook sin firma HMAC | RESUELTO | Verificacion HMAC-SHA256 + idempotencia |
| C5 | Admin/woocommerce sin auth | RESUELTO | Protegido por middleware JWT + path validation |
| C6 | SSRF en rutas dinamicas | RESUELTO | `validatePath()` con regex `[a-zA-Z0-9_-]` |
| C7 | WooCommerce credentials en URL | RESUELTO | Migrado a Basic Auth headers |
| C8 | API key default 'dev-key' | RESUELTO | Eliminado fallback, falla si no esta configurado |

### Vulnerabilidades ALTAS (14/14 resueltas)

| ID | Vulnerabilidad | Estado | Remediacion |
|----|---------------|--------|-------------|
| A1 | Sin rate limiting en auth | RESUELTO | Login 5/15min, register 3/hora |
| A2 | XSS en titulos | RESUELTO | `stripHTMLTags()` en 4 componentes |
| A3 | Debug mode en produccion | RESUELTO | Controlado por env var `FLASK_DEBUG` |
| A4 | Fuga de info en errores | RESUELTO | Mensajes genericos en ~12 API routes |
| A5 | Input validation backend | RESUELTO | Strings max 255, numeros positivos |
| A6 | Fechas sin validar | RESUELTO | try-except con 400 |
| A7 | CORS debil | RESUELTO | Solo HTTPS en produccion |
| A8 | Free trial bypass | RESUELTO | Error explicito si no hay creditos |
| A9 | Credit overflow | RESUELTO | Validacion montos positivos en 4 metodos |
| A10 | Bodies admin sin validar | RESUELTO | Limite 1MB en 12 rutas |
| A11 | Product ID/slug sin validar | RESUELTO | Regex validation |
| A12 | CSRF debil | MITIGADO | Origin validation + SameSite cookies |
| A13 | Sin limite body size | RESUELTO | 1MB en admin routes |
| A14 | Paginacion DoS | MITIGADO | Validacion existente (max 100/page, 1000 pages) |

### Vulnerabilidades MEDIAS (parcialmente resueltas)

| ID | Vulnerabilidad | Estado | Remediacion |
|----|---------------|--------|-------------|
| M1 | CSP unsafe-eval | RESUELTO | Eliminado unsafe-eval, agregado upgrade-insecure-requests |
| M2 | Password validation | PENDIENTE | Blacklist limitada |
| M3 | Open redirects | PENDIENTE | redirectTo sin whitelist |
| M4 | Rate limit publicos | PENDIENTE | Solo auth tiene rate limit |
| M5 | Secrets en .env | PENDIENTE | Sin secrets manager |
| M6 | Rate limit backend | PENDIENTE | Solo game sessions limitado |
| M7 | Mass assignment | PENDIENTE | Campos manuales pero sin proteccion formal |
| M8 | Headers faltantes | PARCIAL | Agregados upgrade-insecure-requests, block-all-mixed-content |
| M9 | Enteros sin rango (backend) | RESUELTO | months 1-24, threshold 1-100 |
| M10 | Order validation | RESUELTO | Email + quantities validados |
| M11 | Discount codes expuestos | PENDIENTE | |
| M12 | groq version laxa | PENDIENTE | |
| M13 | console.error en browser | PENDIENTE | Solo server-side console.error queda |

### Vulnerabilidades BAJAS

| ID | Vulnerabilidad | Estado |
|----|---------------|--------|
| B1 | Cookie SameSite | RESUELTO (refresh cookie usa Strict) |
| B2 | Profile email validation | RESUELTO (regex + whitelist de campos en profile route) |
| B3 | .env.example expone estructura | ACEPTADO (riesgo bajo) |
| B4 | Error handling inconsistente | RESUELTO (estandarizado) |
| B5 | Typo FreeTiralLimitError | RESUELTO (renombrado a FreeTrialLimitError) |
| B6 | Sin timeout en llamadas externas | RESUELTO (AbortSignal.timeout en rutas Next; requests con timeout=15 en Flask) |
| B7 | Sin audit logging | PENDIENTE |

---

## Auditoria: hallazgos y remediaciones (2026-07-04)

| ID | Vulnerabilidad | Severidad | Estado | Remediacion |
|----|---------------|-----------|--------|-------------|
| C9 | IDOR en `PUT /api/auth/profile`: `customerId` venia del body sin autenticacion, cualquiera podia editar el perfil/email de otro usuario | CRITICA | RESUELTO | El customer ID se deriva del JWT verificado; requiere access token; whitelist de campos |
| C10 | `discount_amount` controlado por el cliente en `POST /api/redemptions/`: permitia crear cupones de monto arbitrario pagando pocos puntos | CRITICA | RESUELTO | El monto se deriva siempre server-side de `points_cost / 100` |
| C11 | `POST /api/orders` reenviaba el body completo a WooCommerce: el cliente podia fijar `set_paid: true` o precios en `line_items.total` | CRITICA | RESUELTO | Payload reconstruido server-side: `set_paid=false` forzado, line_items limitados a product_id/quantity, shipping total validado |
| A15 | `JWT_SECRET` con fallback a cadena vacia: tokens falsificables si falta la env var | ALTA | RESUELTO | `getJwtSecret()` lanza error si el secret falta o tiene <32 chars |
| A16 | Sin lock de fila en wallet: doble gasto de creditos/puntos con requests concurrentes | ALTA | RESUELTO | `with_for_update()` en `get_or_create_wallet` |
| M14 | Comparacion de API key vulnerable a timing attacks; no fallaba si la key no estaba configurada | MEDIA | RESUELTO | `hmac.compare_digest` + 500 si falta configuracion |
| M15 | Inputs sin validar tipo en games/redemptions/readings: strings o JSON invalido causaban 500 | MEDIA | RESUELTO | Validacion de tipos (score, result, points_cost, game_data, user_input) y `get_json(silent=True)` |
| M16 | Fallback Base64 legacy vigente despues del plazo planeado | MEDIA | RESUELTO | Eliminado de `user/[...path]/route.ts`; solo JWT |

---

## Variables de entorno sensibles

### Frontend (`dhart_next/.env.local`)

| Variable | Proposito | Sensibilidad |
|----------|-----------|--------------|
| `WOOCOMMERCE_CONSUMER_KEY` | Auth WooCommerce API | ALTA - nunca exponer al browser |
| `WOOCOMMERCE_CONSUMER_SECRET` | Auth WooCommerce API | ALTA |
| `FLASK_API_KEY` | Auth Flask backend | ALTA |
| `JWT_SECRET` | Firmar/verificar JWT | CRITICA - min 256 bits, rotar periodicamente |
| `JWT_ACCESS_TTL` | Vida del access token (segundos) | BAJA (default: 900) |
| `JWT_REFRESH_TTL` | Vida del refresh token (segundos) | BAJA (default: 604800) |
| `NEXT_PUBLIC_WOOCOMMERCE_URL` | URL WordPress | BAJA (publica) |
| `NEXT_PUBLIC_GA4_ID` | Google Analytics | BAJA (publica) |
| `NEXT_PUBLIC_CLARITY_ID` | Microsoft Clarity | BAJA (publica) |

### Backend (`dhart_back/.env`)

| Variable | Proposito | Sensibilidad |
|----------|-----------|--------------|
| `FLASK_API_KEY` | Validar requests del frontend | ALTA |
| `DATABASE_URL` | Conexion a PostgreSQL | CRITICA |
| `WOOCOMMERCE_CONSUMER_KEY` | Auth WooCommerce | ALTA |
| `WOOCOMMERCE_CONSUMER_SECRET` | Auth WooCommerce | ALTA |
| `WOOCOMMERCE_WEBHOOK_SECRET` | Verificar firma HMAC de webhooks | ALTA |
| `GROQ_API_KEY` | API de IA para lecturas | ALTA |
| `CORS_ORIGINS` | Origenes permitidos | MEDIA |
| `FLASK_DEBUG` | Debug mode (false en prod) | MEDIA |

### Reglas

- Nunca commitear archivos `.env` o `.env.local`
- Variables `NEXT_PUBLIC_*` son las unicas visibles en el browser
- `JWT_SECRET` debe ser de al menos 32 caracteres aleatorios
- Rotar `FLASK_API_KEY` y `JWT_SECRET` periodicamente
- En produccion, usar un secrets manager (AWS Secrets Manager, Vault, etc.)

---

## Pendientes y mejoras futuras

### Prioridad alta
1. ~~**Eliminar fallback Base64**~~ - HECHO 2026-07-04: removido de `user/[...path]/route.ts`
2. **Rate limiting en endpoints publicos** - `/api/products`, `/api/posts`, `/api/categories`
3. **Rate limiting en Flask** - Instalar `flask-limiter`
4. **Open redirect fix** - Validar `redirectTo` contra whitelist en `useAuth.ts` (riesgo bajo: hoy solo recibe literales del codigo, no input del usuario)

### Prioridad media
5. **Secrets manager** - Migrar de .env a un sistema de secretos
6. **Audit logging** - Loguear operaciones sensibles (login, pagos, cambios admin)
7. **Password validation** - Integrar zxcvbn o haveibeenpwned
8. **Schema validation** - zod en frontend, marshmallow en backend para bodies JSON
9. ~~**Timeout en llamadas externas**~~ - HECHO 2026-07-04: `AbortSignal.timeout` en rutas Next
10. **CSRF tokens reales** - Complementar validacion de Origin con tokens por sesion

### Prioridad baja
11. **Cross-Origin-Opener-Policy** y **Cross-Origin-Embedder-Policy** headers
12. ~~**Fijar version de groq**~~ - HECHO 2026-07-04: acotado a `>=0.9.0,<1.0.0`
13. **Ocultar discount codes** de to_dict() por defecto
14. ~~**Corregir typo**~~ - HECHO 2026-07-04: FreeTrialLimitError
