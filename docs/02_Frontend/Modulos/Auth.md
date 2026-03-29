# Frontend Auth

## Archivos clave

- `src/modules/auth/services/auth_service.ts`
- `app/api/auth/login/route.ts`
- `app/api/auth/register/route.ts`
- `app/api/auth/refresh/route.ts`
- `app/api/auth/me/route.ts`
- `app/api/auth/profile/route.ts`
- `app/api/auth/logout/route.ts`

## Modelo principal

```json
{
  "id": 123,
  "username": "demo",
  "email": "demo@example.com",
  "firstName": "Demo",
  "lastName": "User",
  "displayName": "Demo User",
  "avatar": "https://...",
  "roles": ["customer"]
}
```

## Servicios frontend

### `login(credentials)`

- Ruta: `POST /api/auth/login`

Request:

```json
{
  "username": "demo",
  "password": "secret"
}
```

Response:

```json
{
  "accessToken": "jwt-access-token",
  "user": {
    "id": 123,
    "username": "demo",
    "email": "demo@example.com",
    "firstName": "Demo",
    "lastName": "User",
    "displayName": "Demo User",
    "avatar": "https://...",
    "roles": ["customer"]
  }
}
```

Notas:

- Tambien setea cookie `dhart_refresh_token` como `httpOnly`.
- Tiene rate limit por IP.

### `register(credentials)`

- Ruta: `POST /api/auth/register`

Request:

```json
{
  "username": "demo",
  "email": "demo@example.com",
  "password": "secret",
  "first_name": "Demo",
  "last_name": "User"
}
```

Response del endpoint:

```json
{
  "id": 123,
  "username": "demo",
  "email": "demo@example.com",
  "first_name": "Demo",
  "last_name": "User"
}
```

Notas:

- El servicio `register()` luego invoca `login()` automaticamente.

### `getCurrentUser(token)` y `verifyToken(token)`

- Ruta: `GET /api/auth/me`
- Header requerido: `Authorization: Bearer <accessToken>`

Response:

```json
{
  "id": 123,
  "username": "demo",
  "email": "demo@example.com",
  "firstName": "Demo",
  "lastName": "User",
  "roles": ["customer"]
}
```

### `refreshAccessToken()`

- Ruta: `POST /api/auth/refresh`
- Requiere cookie `dhart_refresh_token`

Response:

```json
{
  "accessToken": "new-access-token",
  "user": {
    "id": 123,
    "username": "demo",
    "email": "demo@example.com",
    "firstName": "Demo",
    "lastName": "User",
    "roles": ["customer"]
  }
}
```

### `updateUserProfile(token, userId, data)`

- Ruta: `PUT /api/auth/profile`

Request:

```json
{
  "customerId": 123,
  "data": {
    "firstName": "Demo",
    "lastName": "User",
    "email": "demo@example.com"
  }
}
```

Response del endpoint:

```json
{
  "id": 123,
  "username": "demo",
  "email": "demo@example.com",
  "first_name": "Demo",
  "last_name": "User",
  "avatar_url": "https://..."
}
```

### `logoutService()`

- Ruta: `POST /api/auth/logout`

Response:

```json
{
  "message": "Logged out successfully"
}
```

## Observaciones

- El refresh vive en cookie, el access token en store cliente.
- `useAuthStore` maneja rehidratacion y refresh silencioso.
- El flujo cliente autenticado para otros modulos se apoya en `fetchUserApi()` y `fetchAdminApi()`.
