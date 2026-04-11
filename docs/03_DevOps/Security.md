# Security Policy

**Ultima actualizacion:** 2026-03-29 | **Version:** 1.0.0

## Medidas de Seguridad Implementadas

### 1. Proteccion de Variables de Entorno

**Estado:** Implementado

- Todas las credenciales sensibles se almacenan en archivos `.env` (excluidos del repositorio)
- Se provee `.env.example` como referencia
- Nunca commitear credenciales reales al control de versiones

```bash
# Rotar las API keys de WooCommerce si fueron expuestas anteriormente
# Ve a WooCommerce > Settings > Advanced > REST API
```

### 2. Proteccion XSS (Cross-Site Scripting)

**Estado:** Implementado

- Todo el contenido HTML de WordPress/WooCommerce se sanitiza con DOMPurify
- Utilidades de sanitizacion en `src/lib/security/sanitize.ts`
- Dos niveles de sanitizacion:
  - `sanitizeHTML()` - Para descripciones completas (permite mas tags)
  - `sanitizeShortDescription()` - Para descripciones cortas (mas restrictivo)
  - `sanitizeGutenbergHTML()` - Extendido para bloques WordPress
  - `stripHTML()` - Elimina todo HTML, conserva texto

### 3. Validacion de Inputs

**Estado:** Implementado

- Todas las API routes validan y sanitizan parametros de entrada
- Utilidades de validacion en `src/lib/security/validation.ts`

| Funcion                  | Descripcion                                                   |
| ------------------------ | ------------------------------------------------------------- |
| `validateInteger()`      | Limites min/max, manejo de NaN                                |
| `validateFloat()`        | Validacion decimal con restricciones                          |
| `validateString()`       | Limites de longitud, trimming                                 |
| `validateEmail()`        | Regex RFC-compliant, max 254 chars                            |
| `validatePassword()`     | Min 12 chars, mayuscula, minuscula, numero, caracter especial |
| `validateUsername()`     | 3-30 chars, alfanumerico + guion/underscore                   |
| `sanitizeSearchQuery()`  | Remueve `<>` y comillas, max 100 chars                        |
| `validateIntegerArray()` | Parsea IDs separados por coma, max 50                         |

### 4. Requisitos de Contrasena

**Estado:** Implementado

- Minimo 12 caracteres
- Al menos una mayuscula
- Al menos una minuscula
- Al menos un numero
- Al menos un caracter especial

### 5. Headers de Seguridad

**Estado:** Implementado — configurados en `next.config.mjs`

- `Strict-Transport-Security` - Fuerza HTTPS
- `X-Frame-Options` - Previene clickjacking
- `X-Content-Type-Options` - Previene MIME sniffing
- `Content-Security-Policy` - Previene varios ataques
- `Referrer-Policy` - Controla informacion de referrer
- `Permissions-Policy` - Restringe funcionalidades del navegador

### 6. Proteccion CSRF

**Estado:** Implementado

- Middleware valida el origen en peticiones de cambio de estado (POST, PUT, DELETE, PATCH)
- Ubicado en `middleware.ts`
- Bloquea peticiones cross-origin

### 7. Logging Condicional

**Estado:** Implementado

- Logger seguro para produccion en `src/lib/logger.ts`
- Los console.log solo aparecen en desarrollo
- Los logs de error se sanitizan en produccion

### 8. Seguridad de Dependencias

**Estado:** Implementado

- Vulnerabilidades transitorias remediadas con actualizaciones y `npm audit fix`
- Una vulnerabilidad de alta severidad directa permanece en `next@14.2.35`
- Resolver la advertencia de `next` requiere una actualizacion mayor a `next@16.x`

### 9. Riesgo Aceptado: Next.js 14

**Estado:** Riesgo aceptado temporalmente

- Version actual: `next@14.2.35`
- Resultado de auditoria: `1 high severity vulnerability`
- `npm audit fix --force` actualizaria a `next@16.2.1`, que es un cambio rompiente
- La aplicacion usa `app` router, `middleware.ts`, `headers()` personalizados y optimizacion de imagenes

**Decision actual:**
- Permanecer en `Next 14` es aceptable solo como decision de compatibilidad a corto plazo
- No es aceptable a largo plazo porque la vulnerabilidad esta en el framework mismo
- Antes de considerar el hardening de produccion completo, planificar y probar una migracion a una rama de `Next` compatible

Ver [[Tech-Debt]] para el plan de migracion.

---

## Recordatorios Criticos

### Hacer:
- Mantener los archivos `.env` seguros y nunca commitearlos
- Rotar las API keys regularmente (cada 90 dias)
- Ejecutar `npm audit` antes de despliegues
- Usar HTTPS en produccion
- Habilitar 2FA para cuentas de admin de WordPress
- Mantener las dependencias actualizadas

### No Hacer:
- Nunca commitear archivos `.env`
- Nunca loggear informacion sensible
- Nunca deshabilitar los headers de seguridad
- Nunca usar contrasenas debiles
- Nunca exponer API keys en codigo del lado del cliente
- Nunca confiar en el input del usuario sin validacion

---

## Checklist de Seguridad para Despliegue

Antes de desplegar a produccion:

- [ ] Las variables de entorno estan configuradas en la plataforma de despliegue
- [ ] Las API keys de WooCommerce han sido rotadas si fueron expuestas
- [ ] El archivo `.env` no esta en el historial de git
- [ ] `npm audit` revisado y cualquier aviso del framework explicitamente aceptado o remediado
- [ ] HTTPS habilitado
- [ ] WordPress/WooCommerce backend actualizado
- [ ] Contrasenas de admin fuertes en uso
- [ ] Application passwords de WordPress en uso (no contrasenas principales)
- [ ] Reglas de firewall configuradas
- [ ] Rate limiting configurado a nivel de infraestructura

---

## Pruebas de Seguridad Recomendadas

1. **Prueba XSS**: Intentar inyectar scripts en descripciones de productos
2. **Prueba CSRF**: Intentar peticiones cross-origin
3. **Inyeccion SQL**: Probar con caracteres especiales (mitigado por WordPress/WooCommerce)
4. **Rate Limiting**: Probar endpoints de API para abuso
5. **Autenticacion**: Probar reset de contrasena, intentos de login

---

## Roadmap de Seguridad

Mejoras futuras recomendadas:

1. **Rate Limiting**: Implementar a nivel de aplicacion
2. **JWT Authentication**: Migrar de Basic Auth a JWT
3. **HttpOnly Cookies**: Almacenar tokens en cookies httpOnly en lugar de localStorage
4. **WAF Integration**: Anadir Web Application Firewall
5. **Security Monitoring**: Implementar monitoreo de seguridad en tiempo real
6. **Automated Security Scans**: Anadir al pipeline CI/CD
7. **Session Management**: Implementar timeouts de sesion apropiados
8. **IP Whitelisting**: Para endpoints de admin

---

## Programa de Actualizacion de Seguridad

- **Dependencias**: Revisar semanalmente con `npm audit`
- **WordPress/WooCommerce**: Actualizar dentro de 48 horas de releases de seguridad
- **API Keys**: Rotar cada 90 dias
- **Revision de Seguridad**: Realizar auditorias trimestrales
