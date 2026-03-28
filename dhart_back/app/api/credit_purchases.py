import hmac
import hashlib
import base64
import os
from flask import Blueprint, jsonify, request, current_app
from .auth import require_api_key, require_user
from ..extensions import db
from ..models.credit_purchase import CreditPurchase
from ..services.economy_service import EconomyService
from ..services.woocommerce_service import WooCommerceService

credit_purchases_bp = Blueprint('credit_purchases', __name__)

# Paquetes de creditos disponibles
CREDIT_PACKAGES = [
    {'id': 'credits_5', 'credits': 5, 'price': 2.99, 'currency': 'USD', 'label': '5 creditos'},
    {'id': 'credits_15', 'credits': 15, 'price': 7.99, 'currency': 'USD', 'label': '15 creditos'},
    {'id': 'credits_30', 'credits': 30, 'price': 12.99, 'currency': 'USD', 'label': '30 creditos'},
]


@credit_purchases_bp.route('/packages', methods=['GET'])
@require_api_key
def list_packages():
    return jsonify(CREDIT_PACKAGES)


@credit_purchases_bp.route('/purchase', methods=['POST'])
@require_api_key
@require_user
def create_purchase(wp_user_id):
    data = request.get_json()
    package_id = data.get('package_id')

    package = next((p for p in CREDIT_PACKAGES if p['id'] == package_id), None)
    if not package:
        return jsonify({'error': 'Paquete no valido'}), 400

    # Crear orden en WooCommerce
    try:
        wc_service = WooCommerceService(
            url=current_app.config['WOOCOMMERCE_URL'],
            consumer_key=current_app.config['WOOCOMMERCE_CONSUMER_KEY'],
            consumer_secret=current_app.config['WOOCOMMERCE_CONSUMER_SECRET'],
        )

        order_data = {
            'payment_method': 'bacs',
            'payment_method_title': 'Creditos AI DHART',
            'set_paid': False,
            'customer_id': wp_user_id,
            'line_items': [{
                'name': f'DHART AI Credits - {package["label"]}',
                'quantity': 1,
                'total': str(package['price']),
            }],
            'meta_data': [
                {'key': '_dhart_credit_package', 'value': package_id},
                {'key': '_dhart_credits_amount', 'value': str(package['credits'])},
            ],
        }

        order = wc_service.create_order(order_data)
        woo_order_id = order.get('id')
        checkout_url = order.get('payment_url', '')

    except Exception as e:
        return jsonify({'error': f'Error al crear orden: {str(e)}'}), 500

    # Registrar compra en Flask
    purchase = CreditPurchase(
        wp_user_id=wp_user_id,
        credits_amount=package['credits'],
        price_paid=package['price'],
        currency=package['currency'],
        woo_order_id=woo_order_id,
        status='pending',
    )
    db.session.add(purchase)
    db.session.commit()

    return jsonify({
        'purchase': purchase.to_dict(),
        'checkout_url': checkout_url,
    }), 201


@credit_purchases_bp.route('/webhook', methods=['POST'])
def woocommerce_webhook():
    """Webhook de WooCommerce cuando una orden se completa."""
    # Verificar firma HMAC-SHA256 del webhook de WooCommerce
    webhook_secret = os.getenv('WOOCOMMERCE_WEBHOOK_SECRET', '')
    if not webhook_secret:
        current_app.logger.error('WOOCOMMERCE_WEBHOOK_SECRET not configured')
        return jsonify({'error': 'Webhook not configured'}), 500

    signature = request.headers.get('X-WC-Webhook-Signature', '')
    body = request.get_data()
    expected = base64.b64encode(
        hmac.new(webhook_secret.encode('utf-8'), body, hashlib.sha256).digest()
    ).decode('utf-8')

    if not hmac.compare_digest(signature, expected):
        return jsonify({'error': 'Invalid signature'}), 401

    # Verificar que el webhook tiene datos validos
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'No data'}), 400

    order_id = data.get('id')
    status = data.get('status')

    if status != 'completed':
        return jsonify({'message': 'Ignored: order not completed'}), 200

    # Buscar compra pendiente (idempotency: solo procesar si esta pendiente)
    purchase = CreditPurchase.query.filter_by(
        woo_order_id=order_id, status='pending'
    ).first()

    if not purchase:
        # Ya fue procesada o no existe - idempotente
        return jsonify({'message': 'No pending purchase found'}), 200

    # Verificar idempotencia: si ya esta completada, no procesar de nuevo
    existing_completed = CreditPurchase.query.filter_by(
        woo_order_id=order_id, status='completed'
    ).first()
    if existing_completed:
        return jsonify({'message': 'Already processed'}), 200

    # Acreditar creditos
    purchase.status = 'completed'
    EconomyService.add_credits(
        purchase.wp_user_id, purchase.credits_amount, 'purchase',
        f'Compra de {purchase.credits_amount} creditos',
        reference_type='credit_purchase', reference_id=purchase.id,
    )
    db.session.commit()

    return jsonify({'message': 'Credits added', 'credits': purchase.credits_amount}), 200


@credit_purchases_bp.route('/history', methods=['GET'])
@require_api_key
@require_user
def purchase_history(wp_user_id):
    purchases = CreditPurchase.query.filter_by(wp_user_id=wp_user_id)\
        .order_by(CreditPurchase.created_at.desc()).all()
    return jsonify([p.to_dict() for p in purchases])
