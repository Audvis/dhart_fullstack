import hmac
import hashlib
import base64
import os
import secrets
import string
from flask import Blueprint, jsonify, request, current_app
from ..shared.decorators import require_api_key, require_user
from ...extensions import db
from .models import PointTransaction, CreditTransaction, CreditPurchase, PointRedemption
from .services import EconomyService, InsufficientBalanceError
from ..shared.woocommerce_service import WooCommerceService

economy_bp = Blueprint('economy', __name__)
credit_purchases_bp = Blueprint('credit_purchases', __name__)
redemptions_bp = Blueprint('redemptions', __name__)


# ─── Economy (wallet, history) ───────────────────────────────────────────────

@economy_bp.route('/wallet', methods=['GET'])
@require_api_key
@require_user
def get_wallet(wp_user_id):
    wallet = EconomyService.get_or_create_wallet(wp_user_id)
    db.session.commit()
    return jsonify(wallet.to_dict())


@economy_bp.route('/points/history', methods=['GET'])
@require_api_key
@require_user
def get_points_history(wp_user_id):
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    per_page = min(per_page, 100)

    query = PointTransaction.query.filter_by(wp_user_id=wp_user_id)

    transaction_type = request.args.get('transaction_type')
    if transaction_type:
        query = query.filter_by(transaction_type=transaction_type)

    query = query.order_by(PointTransaction.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'transactions': [t.to_dict() for t in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
    })


@economy_bp.route('/credits/history', methods=['GET'])
@require_api_key
@require_user
def get_credits_history(wp_user_id):
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    per_page = min(per_page, 100)

    query = CreditTransaction.query.filter_by(wp_user_id=wp_user_id)

    transaction_type = request.args.get('transaction_type')
    if transaction_type:
        query = query.filter_by(transaction_type=transaction_type)

    query = query.order_by(CreditTransaction.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'transactions': [t.to_dict() for t in pagination.items],
        'total': pagination.total,
        'page': pagination.page,
        'pages': pagination.pages,
    })


# ─── Credit Purchases ────────────────────────────────────────────────────────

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
    data = request.get_json(silent=True) or {}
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


# ─── Redemptions ──────────────────────────────────────────────────────────────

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
    data = request.get_json(silent=True) or {}
    redemption_type = data.get('redemption_type', 'discount_code')
    points_cost = data.get('points_cost')

    if redemption_type not in ('discount_code', 'product'):
        return jsonify({'error': 'redemption_type invalido'}), 400

    # Validar tipo ademas del valor: un string aqui causaria un 500
    if not isinstance(points_cost, int) or isinstance(points_cost, bool) or points_cost <= 0:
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
        redemption.notes = 'Pendiente de envio'

    elif redemption_type == 'discount_code':
        # Generar codigo de descuento. El monto se deriva SIEMPRE de los puntos
        # gastados (100 puntos = 1 USD); aceptar un monto enviado por el cliente
        # permitiria crear cupones arbitrarios pagando 1 punto.
        discount_amount = points_cost / 100.0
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
