# Backend de Juegos y Recompensas — Plan de Implementacion

## Contexto

DHart 11:11 necesita un nuevo backend para funcionalidades no-ecommerce: juegos y sistema de recompensas (puntos por jugar, por compras, por registro). WordPress/WooCommerce se mantiene como core del e-commerce. Se requiere login unico — el usuario se registra una vez y accede a tienda + juegos + recompensas.

### Problema actual de seguridad

La autenticacion actual usa Basic Auth (`base64(username:password)`) almacenado en `localStorage`. Las credenciales son trivialmente extraibles del navegador. El nuevo backend resuelve esto migrando a JWT en cookies HttpOnly.

---

## Enfoque: El Nuevo Backend Administra la Auth

El nuevo backend es el dueno de la autenticacion y sincroniza usuarios con WordPress/WooCommerce.

### Por que este enfoque

| Alternativa                        | Razon de descarte                                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| WordPress JWT Plugin               | Plugins de terceros inestables, secreto compartido crea acoplamiento, WP no fue disenado como identity provider |
| Auth externa (Auth0/Supabase)      | Over-engineering, costo adicional, complejidad de integrar con WP                                               |
| **Backend propio como auth owner** | Control total, mejora seguridad, separacion limpia de responsabilidades                                         |

---

## Tech Stack del Nuevo Backend

| Componente    | Tecnologia           | Justificacion                                                           |
| ------------- | -------------------- | ----------------------------------------------------------------------- |
| Runtime       | Node.js + TypeScript | Mismo ecosistema que el frontend, tipos compartidos, WebSockets nativos |
| Framework     | Fastify              | ~3x mas rapido que Express, TypeScript nativo, validacion por esquema   |
| Base de datos | PostgreSQL           | Datos relacionales, transacciones ACID para puntos, soporte JSON        |
| ORM           | Prisma               | Tipos auto-generados, migraciones, Prisma Studio                        |

---

## Arquitectura General

```
          FRONTEND (Next.js - dhart1111.com)
          |- Zustand authStore (user data, NO tokens)
          |- Zustand cartStore
          |- React Query
                |                    |
      [Auth + Games + Rewards]    [Shop API Proxies]
      /api/auth/*                 /api/products
      /api/games/*                /api/orders
      /api/rewards/*              /api/categories
                |                    |
                v                    v
    NUEVO BACKEND (Node.js)     WORDPRESS/WOOCOMMERCE
    PostgreSQL                   admin.dhart1111.com
    JWT auth issuer              Productos, Ordenes, Contenido
    Juegos, Puntos, Rewards
                |
                +-- WC webhook (order.completed) --> Awards purchase points
```

---

## Flujos de Autenticacion

### Registro

```
1. Usuario llena formulario -> POST /api/auth/register (Next.js API route)
2. Next.js proxy -> nuevo backend POST /auth/register
3. Nuevo backend:
   a. Crea usuario en PostgreSQL (password hasheado con argon2/bcrypt)
   b. Llama WooCommerce API: POST /wp-json/wc/v3/customers
      (usando server-side consumer_key/consumer_secret)
   c. Guarda wp_customer_id retornado en tabla de usuarios
   d. Otorga puntos de registro
   e. Emite JWT access token (15min) + refresh token (7 dias)
   f. Retorna { accessToken, refreshToken, user }
4. Next.js API route setea tokens en cookies HttpOnly/Secure/SameSite=Strict
5. Zustand almacena solo datos del usuario (NO tokens)
```

### Login

```
1. POST /api/auth/login -> nuevo backend valida credenciales contra PostgreSQL
2. Emite JWT pair -> Next.js setea cookies HttpOnly
3. Frontend nunca ve los tokens (mejora de seguridad)
```

### Refresh de Tokens

```
1. Access token expira -> backend retorna 401
2. Next.js API route automaticamente llama POST /auth/refresh con refresh token cookie
3. Nuevo par de tokens emitido -> cookies actualizadas -> retry request original
4. Transparente para el frontend
```

### Compra Otorga Puntos

```
1. WooCommerce webhook "order.completed" -> POST /webhooks/woocommerce en nuevo backend
2. Backend busca usuario por wp_customer_id, otorga puntos
3. Job de reconciliacion cada hora como respaldo para webhooks perdidos
```

---

## Gestion de Tokens (JWT)

### Access Token

- **Lifetime:** 15 minutos
- **Almacenamiento:** Cookie HttpOnly, Secure, SameSite=Strict
- **Payload:** `{ sub: userId, email, wpCustomerId, iat, exp }`
- **Firma:** RS256 (asimetrico) — clave publica compartible, privada solo en backend

### Refresh Token

- **Lifetime:** 7 dias
- **Almacenamiento (cliente):** Cookie HttpOnly separada
- **Almacenamiento (servidor):** Hash en tabla `refresh_tokens` (revocable)
- **Rotacion:** Cada refresh emite nuevo par e invalida el anterior

---

## Schema de Base de Datos (PostgreSQL/Prisma)

### Usuarios y Auth

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username        VARCHAR(30) UNIQUE NOT NULL,
  email           VARCHAR(254) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  first_name      VARCHAR(100),
  last_name       VARCHAR(100),
  avatar_url      VARCHAR(500),
  wp_customer_id  INTEGER UNIQUE,               -- Link a WooCommerce
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  device_info VARCHAR(255),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  revoked_at  TIMESTAMPTZ
);
```

### Puntos y Recompensas

```sql
CREATE TABLE point_balances (
  user_id         UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total_earned    INTEGER DEFAULT 0,
  total_spent     INTEGER DEFAULT 0,
  current_balance INTEGER DEFAULT 0,            -- Denormalizado para lectura rapida
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TYPE point_event_type AS ENUM (
  'registration', 'purchase', 'game_win', 'game_participation',
  'daily_login', 'referral', 'redemption', 'system_adjustment', 'expiration'
);

CREATE TABLE point_transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type      point_event_type NOT NULL,
  points          INTEGER NOT NULL,             -- Positivo = ganado, negativo = gastado
  description     VARCHAR(500),
  reference_id    VARCHAR(255),
  reference_type  VARCHAR(50),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### Juegos

```sql
CREATE TABLE games (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(100) UNIQUE NOT NULL,
  name            VARCHAR(200) NOT NULL,
  description     TEXT,
  game_type       VARCHAR(50) NOT NULL,         -- 'spin_wheel', 'scratch_card', 'trivia', 'memory'
  config          JSONB NOT NULL,
  points_to_play  INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE game_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id),
  game_id         UUID NOT NULL REFERENCES games(id),
  started_at      TIMESTAMPTZ DEFAULT NOW(),
  completed_at    TIMESTAMPTZ,
  score           INTEGER,
  result          JSONB,
  points_earned   INTEGER DEFAULT 0,
  points_spent    INTEGER DEFAULT 0
);
```

---

## API del Nuevo Backend

### Auth Endpoints

```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
PUT    /auth/me
POST   /auth/forgot-password
POST   /auth/reset-password
```

### Rewards Endpoints

```
GET    /rewards
GET    /rewards/:id
POST   /rewards/:id/redeem
GET    /points/history
GET    /points/balance
```

### Games Endpoints

```
GET    /games
GET    /games/:slug
POST   /games/:slug/start
POST   /games/:slug/complete
GET    /games/history
```

### Webhook Endpoints

```
POST   /webhooks/woocommerce
```

---

## Cambios al Frontend Existente (Next.js)

### Archivos a Modificar

#### `src/modules/auth/services/auth_service.ts`

Reemplazar llamadas directas a WordPress REST API por llamadas al nuevo backend via API routes de Next.js.

#### `src/modules/auth/store/authStore.ts`

Eliminar `token` del state. Los JWT viven en cookies HttpOnly (invisibles para JavaScript).

#### `middleware.ts`

Agregar validacion JWT desde cookies para rutas protegidas:

- `/profile`, `/shop/orders` — requieren autenticacion
- `/games/*`, `/rewards/*` — requieren autenticacion

### Nuevas API Routes a Crear

```
app/api/auth/login/route.ts      — Proxy al backend, setea cookies HttpOnly
app/api/auth/register/route.ts   — Proxy al backend
app/api/auth/refresh/route.ts    — Refresh de tokens
app/api/auth/logout/route.ts     — Limpia cookies
app/api/auth/me/route.ts         — Retorna usuario actual desde JWT
app/api/games/[slug]/route.ts    — Endpoints de juegos
app/api/rewards/route.ts         — Catalogo y redencion de recompensas
```

---

## Seguridad

| Aspecto                   | Implementacion                                                                  |
| ------------------------- | ------------------------------------------------------------------------------- |
| Firma JWT                 | RS256 (asimetrico). Clave publica compartible, privada solo en backend          |
| Almacenamiento tokens     | Cookies HttpOnly, Secure, SameSite=Strict. Nunca en localStorage                |
| Refresh token rotation    | Cada refresh emite nuevo par e invalida el anterior                             |
| Race conditions de puntos | `SELECT ... FOR UPDATE` en transaccion PostgreSQL                               |
| Anti-trampa en juegos     | Logica validada server-side. Cliente envia acciones, servidor computa resultado |
| Webhook verification      | Validar firma HMAC de WooCommerce en webhooks entrantes                         |
| Rate limiting             | Aplicar rate limits en endpoints de auth y juegos                               |
| CORS                      | Solo permitir origen de dhart1111.com                                           |

---

## Fases de Implementacion

### Fase 1: Fundacion del Backend
- Inicializar proyecto Node.js + Fastify + TypeScript
- Configurar PostgreSQL + Prisma (schema, migraciones)
- Implementar auth: register, login, refresh, logout, me
- JWT con RS256
- Tests unitarios para flujos de auth
- Dockerizar y desplegar en Dokploy

### Fase 2: Migracion de Auth en Frontend
- Crear API routes en Next.js (`/api/auth/*`) como proxy al backend con manejo de cookies
- Actualizar `auth_service.ts`, `authStore.ts`, `auth.ts`, `middleware.ts`
- Ejecutar script de migracion de usuarios existentes

### Fase 3: Sistema de Recompensas
- Tablas y endpoints de puntos/rewards en backend
- Configurar WooCommerce webhook para `order.completed`
- UI: catalogo de rewards, historial de puntos, balance

### Fase 4: Sistema de Juegos
- Tablas y endpoints de juegos en backend
- Framework de validacion server-side
- Implementar primer juego (sugerencia: ruleta/spin-the-wheel)
- Limites diarios y medidas anti-abuso

### Fase 5: Limpieza y Hardening
- Eliminar codigo legacy de Basic Auth
- Rate limiting en backend
- Monitoreo y alertas
- Auditoria de seguridad

---

## Variables de Entorno del Nuevo Backend

```env
DATABASE_URL=postgresql://user:password@host:5432/dhart_games
JWT_PRIVATE_KEY=...
JWT_PUBLIC_KEY=...
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
WOOCOMMERCE_URL=https://wordpress.example.com
WOOCOMMERCE_CONSUMER_KEY=ck_...
WOOCOMMERCE_CONSUMER_SECRET=cs_...
WOOCOMMERCE_WEBHOOK_SECRET=...
PORT=3001
CORS_ORIGIN=https://dhart1111.com
NODE_ENV=production
```

---

## Notas Adicionales

- **Guest checkout sigue funcionando** — no requiere autenticacion, `customer_id: 0` en ordenes de WooCommerce
- **WebSockets** — considerar para notificaciones de puntos en tiempo real y juegos interactivos
- **Backup de datos** — configurar backups automaticos de PostgreSQL en Dokploy
