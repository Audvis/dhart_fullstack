# Backend Shared Utilities

## Propósito

El módulo `shared` contiene utilidades y convenciones transversales a todos los demás módulos del backend. No expone blueprints ni rutas de API propias, sino funciones para decorar rutas, estandarizar errores y estructurar las respuestas.

## Decoradores de Autenticación (`decorators.py`)

- `@require_api_key`: Verifica que la cabecera `X-API-Key` coincida con la configurada en `FLASK_API_KEY`. Si falla, retorna 401: `{"error": "Invalid or missing API key"}`.
- `@require_user`: Verifica la cabecera `X-WP-User-Id` y comprueba que sea un ID numérico válido. Si es exitoso, inyecta `wp_user_id` en los argumentos de la función de la ruta. Si falla retorna 401.

## Manejo de Errores (`errors.py`)

Estandariza las respuestas de error en objetos JSON homogéneos:

- `error_response(message, status_code=400)`: Genera una respuesta `{"error": message}` con el código proporcionado.
- `not_found_response(resource='Resource')`: Genera una respuesta `{"error": "{resource} not found"}` con código 404.

## Paginación (`pagination.py`)

Provee un envoltorio sobre la paginación de SQLAlchemy.

- `paginate_query(query, page=1, per_page=20, max_per_page=100)`: Retorna un diccionario estándar utilizado por los distintos endpoints que devuelven listas paginadas:
  
  ```python
  {
      'items': [...],     # Array de elementos (luego a ser serializados)
      'total': int,       # Cantidad total de registros
      'page': int,        # Página actual
      'pages': int        # Cantidad total de páginas
  }
  ```
