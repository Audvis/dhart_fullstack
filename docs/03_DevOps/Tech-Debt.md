# Technical Debt

## Alta Prioridad

### Migrar `dhart_next` de Next 14 a una rama soportada

**Estado:** Pendiente

**Prioridad:** Alta

**Estado actual:**

- El frontend corre en `next@14.2.35`
- `npm audit` reporta `1` vulnerabilidad de alta severidad en `next`
- La advertencia no es eliminable con un `npm audit fix` normal
- `npm audit fix --force` actualizaria a `next@16.2.1`, que es un cambio rompiente

**Por que importa:**

- El problema no resuelto esta en el framework mismo, no en una dependencia transitoria de bajo impacto
- Permanecer en `Next 14` es aceptable solo como decision de compatibilidad a corto plazo
- Tratar el proyecto como completamente endurecido mientras esto permanezca abierto seria inexacto

**Alcance:**

- Actualizar `next` a una rama soportada (`15` o `16`)
- Revisar compatibilidad de `middleware.ts`
- Revisar compatibilidad de `next.config.mjs`
- Validar comportamiento del `app` router
- Validar optimizacion de imagenes y `images.remotePatterns`
- Validar generacion de metadata
- Validar autenticacion y rutas protegidas

**Criterios de salida:**

- `npm audit` ya no reporta la vulnerabilidad de `next`
- `npm run lint` pasa
- `npm run format:check` pasa
- `npm run build` pasa
- Las pruebas de humo manuales pasan para:
  - login
  - profile/session refresh
  - rutas del blog
  - rutas de la tienda
  - rutas protegidas de admin

**Notas de ejecucion sugeridas:**

- No aplicar la actualizacion con `npm audit fix --force` directamente en la rama de trabajo principal
- Actualizar en una rama controlada y validar el comportamiento antes de fusionar
- Verificar headers de seguridad, comportamiento del middleware y manejo de imagenes despues de la migracion

**Registrado el:** 2026-03-29
