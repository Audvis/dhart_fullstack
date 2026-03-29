# AGENTS.md

## Objetivo

Contexto minimo para trabajar en este monorepo con `Claude Code`, `Codex` u otros agentes, priorizando bajo consumo de tokens.

## Repo

- Monorepo fullstack de `DHART 11:11`
- Frontend: `dhart_next/` con `Next.js 14`, `TypeScript`, `Tailwind`, `Zustand`, `TanStack Query`
- Backend: `dhart_back/` con `Flask 3`, `SQLAlchemy`, `Flask-Migrate`
- El frontend consume WooCommerce, WordPress y la API Flask mediante rutas proxy

## Comandos utiles

### Raiz

```powershell
.\start.ps1
```

### Frontend

```powershell
cd dhart_next
npm run dev
npm run build
npm run lint
```

### Backend

```powershell
cd dhart_back
python run.py
flask db migrate -m "descripcion"
flask db upgrade
```

## Restricciones conocidas

- No hay tests configurados actualmente
- Idioma del codigo: ingles
- Comentarios y documentacion: espanol

## Alcance recomendado

- Trabajar solo en los archivos mencionados por el usuario
- No hacer refactors amplios sin pedido explicito
- No explorar modulos no relacionados si no hace falta
- Mantener cambios pequenos y localizados

## Como ahorrar tokens

- Pedir tareas pequenas y concretas
- Mencionar rutas, funciones, errores y archivos exactos
- Evitar pedir revision completa del repo cuando el problema esta localizado
- No pegar archivos completos si basta con fragmentos
- Reutilizar esta guia y la documentacion del repo en lugar de reexplicar contexto
- Si la tarea es larga, resumir estado antes de seguir
- Pedir explicaciones breves salvo que se necesite profundidad

## Forma de pedir trabajo al agente

Preferir prompts como estos:

- `Revisa dhart_back/app/api/sales.py y corrige el bug al eliminar ventas`
- `Trabaja solo en dhart_next/src/modules/auth. No toques otros modulos`
- `Inspecciona primero la causa y luego aplica el cambio`
- `Explica el cambio en pocas lineas`

Evitar prompts como estos:

- `Revisa todo el proyecto`
- `Mejora el codigo en general`
- `Haz refactor completo del frontend`

## Flujo recomendado para tareas largas

1. Inspeccionar solo el area afectada
2. Confirmar causa del problema
3. Aplicar el cambio minimo necesario
4. Verificar con el comando mas directo disponible
5. Resumir resultado en pocas lineas

## Referencias del repo

- Guia mas detallada para Claude: `CLAUDE.md`
- Vision general: `README.md`
