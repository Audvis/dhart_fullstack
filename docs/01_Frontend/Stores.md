# Frontend Stores

## Scope

Stores Zustand relevantes del frontend.

## `useAuthStore`

Responsabilidad:

- usuario actual
- estado de autenticacion
- login, registro, logout
- refresh silencioso de sesion
- actualizacion de perfil

## `useCartStore`

Responsabilidad:

- items del carrito
- cantidades
- apertura/cierre del drawer
- totales

Persistencia:

- `dhart-cart-storage`

## `useCheckoutStore`

Responsabilidad:

- datos temporales del checkout
- validacion y pasos del flujo de compra

## `useEconomyStore`

Responsabilidad:

- wallet del usuario
- saldo de puntos y creditos
- refresh ligero de billetera

## Regla practica

- Estado de servidor: React Query.
- Estado de sesion/UX persistente: Zustand.
