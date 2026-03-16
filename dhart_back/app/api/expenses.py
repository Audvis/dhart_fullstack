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
        query = query.filter(Expense.expense_date >= date.fromisoformat(date_from))
    if date_to:
        query = query.filter(Expense.expense_date <= date.fromisoformat(date_to))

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

    expense = Expense(
        category=data['category'],
        description=data['description'],
        amount=data['amount'],
        expense_date=date.fromisoformat(data['expense_date']) if data.get('expense_date') else date.today(),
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
        expense.expense_date = date.fromisoformat(data['expense_date']) if data['expense_date'] else None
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
