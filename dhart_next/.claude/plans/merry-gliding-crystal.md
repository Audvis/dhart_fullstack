# Plan: Integrar Sentry en Next.js 14

## Contexto

El proyecto no tiene error tracking. Se necesita Sentry para capturar errores en cliente y servidor, con source maps para debugging en producción.

## Paso 1: Instalar `@sentry/nextjs`

```bash
npm install @sentry/nextjs
```

## Paso 2: Archivos de configuración Sentry (3 nuevos)

### `sentry.client.config.ts`

- Inicializa Sentry en el browser
- Condicionado a `NEXT_PUBLIC_SENTRY_DSN`
- Replay de sesiones (10% normal, 100% en errores)
- `tracesSampleRate: 0.2` en producción

### `sentry.server.config.ts`

- Inicializa Sentry en Node.js server
- Condicionado a `NEXT_PUBLIC_SENTRY_DSN`

### `sentry.edge.config.ts`

- Inicializa Sentry en edge runtime (middleware)
- Condicionado a `NEXT_PUBLIC_SENTRY_DSN`

## Paso 3: `instrumentation.ts` (nuevo)

- Hook de Next.js que importa la config de Sentry según el runtime (node vs edge)

## Paso 4: `next.config.mjs`

- Wrappear con `withSentryConfig` de `@sentry/nextjs`
- Opciones: `silent`, `disableLogger`, source maps en producción
- Actualizar CSP para permitir dominios de Sentry:
  - **script-src**: agregar `https://browser.sentry-cdn.com`
  - **connect-src**: agregar `https://*.ingest.us.sentry.io`

## Paso 5: `app/global-error.tsx` (nuevo)

- Error boundary global que captura errores y los envía a Sentry
- UI consistente con el diseño dark del proyecto
- Botón "Intentar de nuevo"

## Paso 6: `.env.example`

- Agregar `NEXT_PUBLIC_SENTRY_DSN`

## Paso 7: `src/lib/logger.ts`

- Integrar `Sentry.captureException` en el método `error` para que los errores logueados se reporten automáticamente a Sentry en producción

## Archivos modificados

- `next.config.mjs` — wrap + CSP
- `.env.example` — nueva variable
- `src/lib/logger.ts` — integrar Sentry.captureException
- `app/layout.tsx` — no se toca (Sentry se auto-inyecta via config)

## Archivos nuevos

- `sentry.client.config.ts`
- `sentry.server.config.ts`
- `sentry.edge.config.ts`
- `instrumentation.ts`
- `app/global-error.tsx`

## Verificación

- `npm run build` compila sin errores
- En dev sin DSN: no se carga Sentry, no hay errores
- Con DSN configurado: errores se reportan a Sentry dashboard
