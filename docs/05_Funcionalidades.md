# Funcionalidades de DHART 11:11

## Proposito

Este documento describe que permite hacer la aplicacion desde el punto de vista funcional. Complementa el analisis tecnico en `04_Analisis-App.md`.

## Tienda online

La tienda permite consultar y comprar productos publicados en WooCommerce.

Funcionalidades principales:

- Ver catalogo de productos en `/shop`.
- Consultar detalle de producto en `/product/[id]`.
- Filtrar o navegar por categorias mediante la API interna de categorias.
- Agregar productos al carrito.
- Persistir el carrito en el navegador.
- Modificar cantidades o eliminar productos del carrito.
- Ejecutar checkout desde `/shop/checkout`.
- Crear ordenes en WooCommerce mediante `/api/orders`.
- Ver confirmacion de orden en `/shop/order-confirmation/[id]`.
- Consultar historial de pedidos en `/shop/orders`.

Dependencias:

- WooCommerce REST API.
- Rutas BFF de Next.js bajo `/api/products`, `/api/categories` y `/api/orders`.
- Store local `cartStore`.

## Autenticacion y cuenta

La aplicacion permite registro, login, sesion persistente y perfil de usuario.

Funcionalidades principales:

- Registrar usuario desde `/auth/register`.
- Iniciar sesion desde `/auth/login`.
- Validar credenciales contra WordPress.
- Crear y renovar tokens JWT internos.
- Guardar tokens en cookies HttpOnly.
- Recuperar sesion al recargar la app.
- Cerrar sesion.
- Consultar usuario actual.
- Actualizar perfil desde `/profile`.

Dependencias:

- Endpoint custom de WordPress `/wp-json/custom/v1/login`.
- WooCommerce customers API para registro.
- Rutas BFF `/api/auth/*`.
- `authStore` para estado de sesion.

## Blog y contenido WordPress

La app consume contenido publicado en WordPress.

Funcionalidades principales:

- Listar entradas del blog en `/blog`.
- Ver detalle de entrada por slug en `/blog/[slug]`.
- Renderizar paginas dinamicas por slug en `/[slug]`.
- Mostrar pagina de contacto en `/contact`.
- Sanitizar contenido HTML antes de renderizarlo.

Dependencias:

- WordPress REST API.
- Rutas BFF `/api/posts` y `/api/posts/[slug]`.
- Servicios server/client de contenido en `src/modules/blog` y `src/modules/pages`.

## Juegos

La seccion de juegos permite iniciar experiencias interactivas y registrar recompensas.

Funcionalidades principales:

- Ver juegos disponibles en `/games`.
- Entrar a un juego por slug en `/games/[slug]`.
- Crear una sesion de juego.
- Completar una sesion con puntaje y resultado.
- Registrar puntos o creditos ganados.
- Consultar historial de sesiones.

Juegos implementados en frontend:

- Trivia.
- Memoria.
- Ahorcado.

Dependencias:

- Backend Flask `/api/games`.
- Proxy autenticado `/api/user/games/*`.
- Modulo backend `games`.
- Modulo backend `economy` para acreditar recompensas.

## Lecturas IA

La seccion de lecturas permite solicitar respuestas generadas por IA segun tipos de lectura configurados.

Funcionalidades principales:

- Ver tipos de lectura en `/readings`.
- Abrir detalle de lectura en `/readings/[slug]`.
- Enviar datos del usuario para generar una lectura.
- Consumir creditos por lectura.
- Usar lecturas gratis si el usuario aun tiene disponibilidad.
- Guardar la sesion y respuesta generada.
- Consultar historial y detalle de lecturas.

Dependencias:

- Backend Flask `/api/readings`.
- Groq/Llama para generacion de respuestas.
- Billetera de creditos del modulo `economy`.

## Billetera, puntos y creditos

La billetera concentra saldos y movimientos del usuario.

Funcionalidades principales:

- Ver saldo de puntos y creditos en `/wallet`.
- Consultar historial de puntos.
- Consultar historial de creditos.
- Mostrar resumen de puntos en componentes compartidos.
- Comprar paquetes de creditos.
- Redirigir a checkout WooCommerce para completar compras.
- Actualizar creditos cuando WooCommerce confirma el pago por webhook.

Dependencias:

- Backend Flask `/api/economy`.
- Backend Flask `/api/credits`.
- Webhook WooCommerce en `/api/credits/webhook`.
- Store `economyStore`.

## Recompensas y canjes

La app permite usar puntos acumulados para obtener beneficios.

Funcionalidades principales:

- Ver catalogo de recompensas en `/rewards`.
- Consultar productos o beneficios canjeables.
- Canjear puntos por producto.
- Canjear puntos por codigo de descuento.
- Guardar historial de canjes.
- Descontar puntos de la billetera.

Dependencias:

- Backend Flask `/api/redemptions`.
- WooCommerce para catalogo/productos y descuentos.
- Billetera del modulo `economy`.

## Seguridad funcional

Controles implementados:

- Tokens en cookies HttpOnly.
- Refresh token con ruta restringida a `/api/auth`.
- Validacion de origen para metodos `POST`, `PUT`, `PATCH` y `DELETE`.
- Rate limit en login y registro.
- API key interna entre Next.js y Flask.
- Header `X-WP-User-Id` para operaciones asociadas a usuario.
- Validacion simple de path en proxy generico `/api/user/[...path]`.
- Sanitizacion de contenido HTML de WordPress.

## Analitica y experiencia global

Funcionalidades transversales:

- Tema visual con `next-themes`.
- Barra superior global.
- Banner de cookies.
- Notificaciones con `sonner`.
- Google Analytics 4 opcional.
- Microsoft Clarity opcional.
- Cache y fetching con TanStack Query.
