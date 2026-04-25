from datetime import date
from flask import Blueprint, request, jsonify, current_app
from ..shared.decorators import require_api_key
from ...extensions import db
from .models import Store, Expense, Income
from .services import WooCommerceService

stores_bp = Blueprint('stores', __name__)
expenses_bp = Blueprint('expenses', __name__)
income_bp = Blueprint('income', __name__)
woocommerce_bp = Blueprint('woocommerce', __name__)


# ─── Stores ───────────────────────────────────────────────────────────────────

@stores_bp.route('', methods=['GET'])
@require_api_key
def get_stores():
    active = request.args.get('active')
    query = Store.query

    if active is not None:
        query = query.filter_by(is_active=active.lower() == 'true')

    stores = query.order_by(Store.created_at.desc()).all()
    return jsonify([s.to_dict() for s in stores])


@stores_bp.route('/<int:store_id>', methods=['GET'])
@require_api_key
def get_store(store_id):
    store = Store.query.get_or_404(store_id)
    return jsonify(store.to_dict())


@stores_bp.route('', methods=['POST'])
@require_api_key
def create_store():
    data = request.get_json()
    if not data or not data.get('name'):
        return jsonify({'error': 'Name is required'}), 400

    # Validar longitud de campos de texto
    for field in ('name', 'address', 'city', 'phone'):
        if data.get(field) and len(str(data[field])) > 255:
            return jsonify({'error': f'{field} must be 255 characters or less'}), 400

    store = Store(
        name=data['name'],
        address=data.get('address'),
        city=data.get('city'),
        phone=data.get('phone'),
        is_active=data.get('is_active', True),
    )
    db.session.add(store)
    db.session.commit()
    return jsonify(store.to_dict()), 201


@stores_bp.route('/<int:store_id>', methods=['PUT'])
@require_api_key
def update_store(store_id):
    store = Store.query.get_or_404(store_id)
    data = request.get_json()

    # Validar longitud de campos de texto
    for field in ('name', 'address', 'city', 'phone'):
        if field in data and data[field] and len(str(data[field])) > 255:
            return jsonify({'error': f'{field} must be 255 characters or less'}), 400

    if 'name' in data:
        store.name = data['name']
    if 'address' in data:
        store.address = data['address']
    if 'city' in data:
        store.city = data['city']
    if 'phone' in data:
        store.phone = data['phone']
    if 'is_active' in data:
        store.is_active = data['is_active']

    db.session.commit()
    return jsonify(store.to_dict())


@stores_bp.route('/<int:store_id>', methods=['DELETE'])
@require_api_key
def delete_store(store_id):
    store = Store.query.get_or_404(store_id)
    store.is_active = False
    db.session.commit()
    return jsonify({'message': 'Store deactivated'})



# ─── Expenses ─────────────────────────────────────────────────────────────────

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


# ─── Income ───────────────────────────────────────────────────────────────────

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



# ─── WooCommerce ──────────────────────────────────────────────────────────────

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
    # Eliminar params vacios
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
