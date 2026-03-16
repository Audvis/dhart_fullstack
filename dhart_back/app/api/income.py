from datetime import date
from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models.income import Income
from .auth import require_api_key

income_bp = Blueprint('income', __name__)


@income_bp.route('', methods=['GET'])
@require_api_key
def get_incomes():
    source = request.args.get('source')
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    store_id = request.args.get('store_id', type=int)

    query = Income.query

    if source:
        query = query.filter_by(source=source)
    if store_id:
        query = query.filter_by(store_id=store_id)
    if date_from:
        query = query.filter(Income.income_date >= date.fromisoformat(date_from))
    if date_to:
        query = query.filter(Income.income_date <= date.fromisoformat(date_to))

    incomes = query.order_by(Income.income_date.desc()).all()
    return jsonify([i.to_dict() for i in incomes])


@income_bp.route('/<int:income_id>', methods=['GET'])
@require_api_key
def get_income(income_id):
    income = Income.query.get_or_404(income_id)
    return jsonify(income.to_dict())


@income_bp.route('', methods=['POST'])
@require_api_key
def create_income():
    data = request.get_json()
    if not data or not data.get('source') or not data.get('description') or data.get('amount') is None:
        return jsonify({'error': 'source, description and amount are required'}), 400

    income = Income(
        source=data['source'],
        description=data['description'],
        amount=data['amount'],
        income_date=date.fromisoformat(data['income_date']) if data.get('income_date') else date.today(),
        store_id=data.get('store_id'),
        reference_id=data.get('reference_id'),
        notes=data.get('notes'),
    )
    db.session.add(income)
    db.session.commit()
    return jsonify(income.to_dict()), 201


@income_bp.route('/<int:income_id>', methods=['PUT'])
@require_api_key
def update_income(income_id):
    income = Income.query.get_or_404(income_id)
    data = request.get_json()

    if 'source' in data:
        income.source = data['source']
    if 'description' in data:
        income.description = data['description']
    if 'amount' in data:
        income.amount = data['amount']
    if 'income_date' in data:
        income.income_date = date.fromisoformat(data['income_date']) if data['income_date'] else None
    if 'store_id' in data:
        income.store_id = data['store_id']
    if 'reference_id' in data:
        income.reference_id = data['reference_id']
    if 'notes' in data:
        income.notes = data['notes']

    db.session.commit()
    return jsonify(income.to_dict())


@income_bp.route('/<int:income_id>', methods=['DELETE'])
@require_api_key
def delete_income(income_id):
    income = Income.query.get_or_404(income_id)
    db.session.delete(income)
    db.session.commit()
    return jsonify({'message': 'Income deleted'})
