import secrets
import string
from flask import Blueprint, jsonify, request, current_app
from .auth import require_api_key, require_user
from ..extensions import db
from ..models.point_redemption import PointRedemption
from ..services.economy_service import EconomyService, InsufficientBalanceError
from ..services.woocommerce_service import WooCommerceService

redemptions_bp = Blueprint('redemptions', __name__)


@redemptions_bp.route('/catalog', methods=['GET'])
@require_api_key
def get_catalog():
    """Lista productos canjeables con precio en puntos."""
    try:
        wc_service = WooCommerceService(
            url=current_app.config['WOOCOMMERCE_URL'],
            consumer_key=current_app.config['WOOCOMMERCE_CONSUMER_KEY'],
            consumer_secret=current_app.config['WOOCOMMERCE_CONSUMER_SECRET'],
        )

        params = {
            'per_page': request.args.get('per_page', 20),
            'page': request.args.get('page', 1),
            'tag': 'recompensa',
        }
        products = wc_service.get_products(params)

        catalog = []
        for product in products:
            price = float(product.get('price', 0) or 0)
            points_cost = int(price * 100)
            catalog.append({
                'woo_product_id': product['id'],
                'name': product['name'],
                'price': price,
                'points_cost': points_cost,
                'image': product.get('images', [{}])[0].get('src', '') if product.get('images') else '',
                'permalink': product.get('permalink', ''),
            })

        return jsonify(catalog)
    except Exception as e:
        return jsonify({'error': f'Error al cargar catalogo: {str(e)}'}), 500


@redemptions_bp.route('/', methods=['POST'])
@require_api_key
@require_user
def redeem_points(wp_user_id):
    data = request.get_json()
    redemption_type = data.get('redemption_type', 'discount_code')
    points_cost = data.get('points_cost')

    if not points_cost or points_cost <= 0:
        return jsonify({'error': 'points_cost invalido'}), 400

    # Descontar puntos
    try:
        wallet, _ = EconomyService.deduct_points(
            wp_user_id, points_cost, 'redemption',
            f'Canje de {points_cost} puntos',
            reference_type='point_redemption',
        )
    except InsufficientBalanceError as e:
        return jsonify({'error': str(e)}), 400

    redemption = PointRedemption(
        wp_user_id=wp_user_id,
        redemption_type=redemption_type,
        points_spent=points_cost,
        status='pending',
    )

    if redemption_type == 'product':
        redemption.woo_product_id = data.get('woo_product_id')
        redemption.product_name = data.get('product_name', '')
        redemption.status = 'pending'
        redemption.notes = 'Pendiente de envio por admin'

    elif redemption_type == 'discount_code':
        # Generar codigo de descuento
        discount_amount = data.get('discount_amount', points_cost / 100.0)
        code = 'DHART-' + ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))

        try:
            wc_service = WooCommerceService(
                url=current_app.config['WOOCOMMERCE_URL'],
                consumer_key=current_app.config['WOOCOMMERCE_CONSUMER_KEY'],
                consumer_secret=current_app.config['WOOCOMMERCE_CONSUMER_SECRET'],
            )
            coupon = wc_service.create_coupon({
                'code': code,
                'discount_type': 'fixed_cart',
                'amount': str(discount_amount),
                'individual_use': True,
                'usage_limit': 1,
                'email_restrictions': [],
                'meta_data': [
                    {'key': '_dhart_redemption', 'value': 'true'},
                    {'key': '_dhart_wp_user_id', 'value': str(wp_user_id)},
                ],
            })
            redemption.discount_code = code
            redemption.discount_amount = discount_amount
            redemption.status = 'fulfilled'
        except Exception as e:
            redemption.notes = f'Error al crear cupon: {str(e)}'
            redemption.status = 'pending'

    db.session.add(redemption)
    db.session.commit()

    return jsonify({
        'redemption': redemption.to_dict(),
        'wallet': wallet.to_dict(),
    }), 201


@redemptions_bp.route('/', methods=['GET'])
@require_api_key
@require_user
def list_redemptions(wp_user_id):
    redemptions = PointRedemption.query.filter_by(wp_user_id=wp_user_id)\
        .order_by(PointRedemption.created_at.desc()).all()
    return jsonify([r.to_dict() for r in redemptions])
