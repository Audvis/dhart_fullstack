from functools import wraps
from flask import request, jsonify, current_app


def require_api_key(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        api_key = request.headers.get('X-API-Key')
        if not api_key or api_key != current_app.config['FLASK_API_KEY']:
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
