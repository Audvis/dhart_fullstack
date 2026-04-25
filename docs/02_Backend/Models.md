# Backend Models

## Fuentes

- `dhart_back/app/modules/economy/models.py`
- `dhart_back/app/modules/games/models.py`
- `dhart_back/app/modules/readings/models.py`

## Economy

- `UserWallet`: saldo de puntos, creditos y lecturas gratis por usuario WordPress.
- `PointTransaction`: historial de movimientos de puntos.
- `CreditTransaction`: historial de movimientos de creditos.
- `CreditPurchase`: compras de paquetes de creditos.
- `PointRedemption`: canjes de puntos por productos o descuentos.

## Games

- `Game`: definicion del juego, tipo, configuracion y recompensa.
- `GameSession`: sesion de juego por usuario, puntaje, resultado y recompensas ganadas.

## Readings

- `ReadingType`: tipo de lectura, costo, prompt y estado activo.
- `ReadingSession`: solicitud de lectura, input del usuario, respuesta IA y creditos consumidos.
