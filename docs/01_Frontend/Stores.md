# Frontend Stores

## Scope

Stores Zustand relevantes del frontend.

## `useAuthStore`

Archivo:

- `src/modules/auth/store/authStore.ts`

Responsabilidad:

- identidad del usuario
- access token en memoria
- hidratacion de sesion persistida
- login, register, logout, refresh y update profile

Estado principal:

```json
{
  "user": null,
  "token": null,
  "isLoading": false,
  "error": null,
  "isAuthenticated": false,
  "hasHydrated": false
}
```

Persistencia:

- persiste `user` e `isAuthenticated`
- no persiste `token`

## `useCartStore`

Archivo:

- `src/modules/shop/store/cartStore.ts`

Responsabilidad:

- carrito de compras
- apertura/cierre del drawer de carrito
- calculo de totales

Estado principal:

```json
{
  "items": [],
  "isOpen": false
}
```

Persistencia:

- persistido en `dhart-cart-storage`

## `useCheckoutStore`

Archivo:

- `src/modules/shop/store/checkoutStore.ts`

Responsabilidad:

- formulario de checkout
- errores de validacion
- bandera de submit en curso

Estado principal:

- `formData.shipping`
- `formData.billing`
- `formData.sameAsShipping`
- `formData.paymentMethod`
- `formData.customerNote`
- `errors`
- `isSubmitting`

Persistencia:

- no persistido

## `useEconomyStore`

Archivo:

- `src/modules/economy/store/economyStore.ts`

Responsabilidad:

- cache ligera del wallet fuera de React Query
- refresh puntual tras juegos, lecturas o canjes

Estado principal:

```json
{
  "wallet": null,
  "isLoading": false,
  "error": null
}
```

Persistencia:

- no persistido

## `useAdminStore`

Archivo:

- `src/modules/admin/store/adminStore.ts`

Responsabilidad:

- filtros persistentes del panel admin
- tienda seleccionada
- rango de fechas
- estado de colapso de sidebar

Estado principal:

```json
{
  "selectedStoreId": null,
  "dateRange": {
    "from": "2026-03-01",
    "to": "2026-03-29"
  },
  "sidebarCollapsed": false
}
```

Persistencia:

- persistido en `dhart-admin-storage`

## Regla practica

- estado de servidor: React Query
- estado de sesion/UX persistente: Zustand
- formularios complejos locales: Zustand o state local segun alcance
