# Flask Backend

## Descripcion

API Flask modular usada por funcionalidades autenticadas de DHART 11:11.

Responsabilidades actuales:

- Billetera de puntos y creditos.
- Compras de creditos.
- Canjes de puntos.
- Juegos y sesiones.
- Lecturas IA.

## Blueprints registrados

```text
/api/economy
/api/games
/api/readings
/api/credits
/api/redemptions
```

## Modulos

- `economy`: wallet, puntos, creditos, compras y canjes.
- `games`: juegos disponibles, sesiones y recompensas.
- `readings`: tipos de lectura, sesiones y generacion IA.
- `shared`: decoradores, errores, paginacion y cliente WooCommerce compartido.

## Seguridad

- `X-API-Key` protege llamadas internas desde Next.js.
- `X-WP-User-Id` vincula operaciones autenticadas con el usuario WordPress.
- Webhooks WooCommerce validan firma HMAC cuando completan compras de creditos.

## Entorno

Variables relevantes:

- `FLASK_API_KEY`
- `DATABASE_URL`
- `WOOCOMMERCE_URL`
- `WOOCOMMERCE_CONSUMER_KEY`
- `WOOCOMMERCE_CONSUMER_SECRET`
- `WOOCOMMERCE_WEBHOOK_SECRET`
- `GROQ_API_KEY`
- `CORS_ORIGINS`
