from flask import Blueprint, request, jsonify, current_app
from ..services.woocommerce_service import WooCommerceService
from .auth import require_api_key

woocommerce_bp = Blueprint('woocommerce', __name__)


@woocommerce_bp.route('/products', methods=['GET'])
@require_api_key
def get_products():
    service = WooCommerceService(
        url=current_app.config['WOOCOMMERCE_URL'],
        consumer_key=current_app.config['WOOCOMMERCE_CONSUMER_KEY'],
        consumer_secret=current_app.config['WOOCOMMERCE_CONSUMER_SECRET'],
    )
    params = {
        'per_page': request.args.get('per_page', '20'),
        'page': request.args.get('page', '1'),
        'search': request.args.get('search', ''),
        'status': 'publish',
    }
    # Remove empty params
    params = {k: v for k, v in params.items() if v}

    try:
        products = service.get_products(params)
        return jsonify(products)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@woocommerce_bp.route('/products/<int:product_id>', methods=['GET'])
@require_api_key
def get_product(product_id):
    service = WooCommerceService(
        url=current_app.config['WOOCOMMERCE_URL'],
        consumer_key=current_app.config['WOOCOMMERCE_CONSUMER_KEY'],
        consumer_secret=current_app.config['WOOCOMMERCE_CONSUMER_SECRET'],
    )

    try:
        product = service.get_product(product_id)
        return jsonify(product)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
