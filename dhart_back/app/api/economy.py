from flask import Blueprint, jsonify, request
from .auth import require_api_key, require_user
from ..extensions import db
from ..models.point_transaction import PointTransaction
from ..models.credit_transaction import CreditTransaction
from ..services.economy_service import EconomyService

economy_bp = Blueprint('economy', __name__)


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
