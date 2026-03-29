from flask import jsonify


def error_response(message, status_code=400):
    """Respuesta de error estandarizada."""
    return jsonify({'error': message}), status_code


def not_found_response(resource='Resource'):
    """Respuesta 404 estandarizada."""
    return jsonify({'error': f'{resource} not found'}), 404
