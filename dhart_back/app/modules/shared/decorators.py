import hmac
from functools import wraps
from flask import request, jsonify, current_app


def require_api_key(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        expected = current_app.config.get('FLASK_API_KEY') or ''
        if not expected:
            current_app.logger.error('FLASK_API_KEY no esta configurada')
            return jsonify({'error': 'Service misconfigured'}), 500
        api_key = request.headers.get('X-API-Key')
        # compare_digest evita filtrar la clave por timing attacks
        if not api_key or not hmac.compare_digest(api_key, expected):
            return jsonify({'error': 'Invalid or missing API key'}), 401
        return f(*args, **kwargs)
    return decorated


def require_user(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        raw = request.headers.get('X-WP-User-Id')
        if not raw:
            return jsonify({'error': 'User ID required'}), 401
        try:
            wp_user_id = int(raw)
        except (ValueError, TypeError):
            return jsonify({'error': 'Invalid User ID'}), 401
        kwargs['wp_user_id'] = wp_user_id
        return f(*args, **kwargs)
    return decorated
