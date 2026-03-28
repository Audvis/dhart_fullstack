from datetime import date
from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models.expense import Expense
from .auth import require_api_key

expenses_bp = Blueprint('expenses', __name__)


@expenses_bp.route('', methods=['GET'])
@require_api_key
def get_expenses():
    category = request.args.get('category')
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    store_id = request.args.get('store_id', type=int)

    query = Expense.query

    if category:
        query = query.filter_by(category=category)
    if store_id:
        query = query.filter_by(store_id=store_id)
    if date_from:
        try:
            query = query.filter(Expense.expense_date >= date.fromisoformat(date_from))
        except ValueError:
            return jsonify({'error': 'Invalid date_from format. Use YYYY-MM-DD'}), 400
    if date_to:
        try:
            query = query.filter(Expense.expense_date <= date.fromisoformat(date_to))
        except ValueError:
            return jsonify({'error': 'Invalid date_to format. Use YYYY-MM-DD'}), 400

    expenses = query.order_by(Expense.expense_date.desc()).all()
    return jsonify([e.to_dict() for e in expenses])


@expenses_bp.route('/<int:expense_id>', methods=['GET'])
@require_api_key
def get_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    return jsonify(expense.to_dict())


@expenses_bp.route('', methods=['POST'])
@require_api_key
def create_expense():
    data = request.get_json()
    if not data or not data.get('category') or not data.get('description') or data.get('amount') is None:
        return jsonify({'error': 'category, description and amount are required'}), 400

    # Validar fecha
    expense_date = date.today()
    if data.get('expense_date'):
        try:
            expense_date = date.fromisoformat(data['expense_date'])
        except ValueError:
            return jsonify({'error': 'Invalid expense_date format. Use YYYY-MM-DD'}), 400

    expense = Expense(
        category=data['category'],
        description=data['description'],
        amount=data['amount'],
        expense_date=expense_date,
        store_id=data.get('store_id'),
        receipt_url=data.get('receipt_url'),
        notes=data.get('notes'),
    )
    db.session.add(expense)
    db.session.commit()
    return jsonify(expense.to_dict()), 201


@expenses_bp.route('/<int:expense_id>', methods=['PUT'])
@require_api_key
def update_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    data = request.get_json()

    if 'category' in data:
        expense.category = data['category']
    if 'description' in data:
        expense.description = data['description']
    if 'amount' in data:
        expense.amount = data['amount']
    if 'expense_date' in data:
        if data['expense_date']:
            try:
                expense.expense_date = date.fromisoformat(data['expense_date'])
            except ValueError:
                return jsonify({'error': 'Invalid expense_date format. Use YYYY-MM-DD'}), 400
        else:
            expense.expense_date = None
    if 'store_id' in data:
        expense.store_id = data['store_id']
    if 'receipt_url' in data:
        expense.receipt_url = data['receipt_url']
    if 'notes' in data:
        expense.notes = data['notes']

    db.session.commit()
    return jsonify(expense.to_dict())


@expenses_bp.route('/<int:expense_id>', methods=['DELETE'])
@require_api_key
def delete_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    db.session.delete(expense)
    db.session.commit()
    return jsonify({'message': 'Expense deleted'})
