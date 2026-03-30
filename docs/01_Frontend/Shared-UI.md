# Frontend Shared UI

## Scope

Resumen de componentes compartidos en `src/shared/ui`.

## Atoms

### `Button.tsx`

- boton base del sistema
- expone variantes reutilizables via helper `buttonVariants`

### `Card.tsx`

- contenedor visual reutilizable para bloques, paneles y resumenes

### `Modal.tsx`

- modal reutilizable usado en admin y formularios

### `Select.tsx`

- select estilizado reutilizable

### `Spinner.tsx`

- estado de carga visual

### `Badge.tsx`

- etiquetas cortas de estado o categoria

### `FormField.tsx`

- campo reutilizable de formularios basicos

### `DataTable.tsx`

- tabla base reutilizable para listas tabulares

### `ThemeToggle.tsx`

- alterna tema visual

### `BackgroundAnimation.tsx`

- fondo visual decorativo

## Molecules

### `Breadcrumbs.tsx`

- navegacion contextual por jerarquia de pagina
- usado en shop y flujos de detalle

### `EmptyState.tsx`

- estado vacio o de error con icono, mensaje y CTA opcional

## Organisms

### `TopNavBar.tsx`

- barra de navegacion superior
- punto de integracion entre carrito, auth y navegacion general

### `CookieBanner.tsx`

- banner de consentimiento o informacion persistente

## Rol en la arquitectura

- los atoms reducen duplicacion de estilos base
- molecules encapsulan patrones comunes de UX
- organisms integran estado de varios modulos pero sin contener logica de dominio profunda

## Dependencias habituales

- Tailwind utilitario
- iconografia Material Symbols en algunas vistas
- stores y hooks de modulos cuando el componente es punto de integracion
