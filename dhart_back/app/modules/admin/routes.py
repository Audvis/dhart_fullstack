from datetime import date
from flask import Blueprint, request, jsonify, current_app
from sqlalchemy import func
from ..shared.decorators import require_api_key
from ...extensions import db
from .models import Store, Shipment, StoreInventory, StoreSale, Expense, Income
from .services import DashboardService, WooCommerceService

stores_bp = Blueprint('stores', __name__)
inventory_bp = Blueprint('inventory', __name__)
sales_bp = Blueprint('sales', __name__)
expenses_bp = Blueprint('expenses', __name__)
income_bp = Blueprint('income', __name__)
dashboard_bp = Blueprint('dashboard', __name__)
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


# ─── Inventory ────────────────────────────────────────────────────────────────

@inventory_bp.route('/shipments', methods=['GET'])
@require_api_key
def get_shipments():
    store_id = request.args.get('store_id', type=int)
    query = Shipment.query

    if store_id:
        query = query.filter_by(store_id=store_id)

    shipments = query.order_by(Shipment.shipment_date.desc()).all()
    return jsonify([s.to_dict(include_items=True) for s in shipments])


@inventory_bp.route('/shipments/<int:shipment_id>', methods=['GET'])
@require_api_key
def get_shipment(shipment_id):
    shipment = Shipment.query.get_or_404(shipment_id)
    return jsonify(shipment.to_dict(include_items=True))


@inventory_bp.route('/shipments', methods=['POST'])
@require_api_key
def create_shipment():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body is required'}), 400

    store_id = data.get('store_id')
    if not store_id:
        return jsonify({'error': 'store_id is required'}), 400

    items_data = data.get('items', [])
    if not items_data:
        return jsonify({'error': 'At least one item is required'}), 400

    # Validar items
    for item_data in items_data:
        if item_data.get('product_name') and len(str(item_data['product_name'])) > 255:
            return jsonify({'error': 'product_name must be 255 characters or less'}), 400
        if item_data.get('product_sku') and len(str(item_data['product_sku'])) > 255:
            return jsonify({'error': 'product_sku must be 255 characters or less'}), 400
        qty = item_data.get('quantity_sent', 0)
        try:
            qty = int(qty)
        except (ValueError, TypeError):
            return jsonify({'error': 'quantity_sent must be a number'}), 400
        price = item_data.get('product_price', 0)
        try:
            price = float(price)
        except (ValueError, TypeError):
            return jsonify({'error': 'product_price must be a number'}), 400
        if price < 0:
            return jsonify({'error': 'product_price must not be negative'}), 400

    shipment_date_str = data.get('shipment_date')
    if shipment_date_str:
        try:
            shipment_d = date.fromisoformat(shipment_date_str)
        except ValueError:
            return jsonify({'error': 'Invalid shipment_date format. Use YYYY-MM-DD'}), 400
    else:
        shipment_d = date.today()

    shipment = Shipment(
        store_id=store_id,
        shipment_date=shipment_d,
        notes=data.get('notes'),
    )
    db.session.add(shipment)
    db.session.flush()  # Obtener shipment.id

    for item_data in items_data:
        if not item_data.get('product_name'):
            continue
        quantity = item_data.get('quantity_sent', 0)
        if quantity <= 0:
            continue
        item = StoreInventory(
            shipment_id=shipment.id,
            store_id=store_id,
            woo_product_id=item_data.get('woo_product_id'),
            product_name=item_data['product_name'],
            product_sku=item_data.get('product_sku'),
            product_price=item_data.get('product_price', 0),
            quantity_sent=quantity,
            quantity_remaining=quantity,
            shipment_date=shipment_d,
            notes=data.get('notes'),
        )
        db.session.add(item)

    db.session.commit()
    return jsonify(shipment.to_dict(include_items=True)), 201


@inventory_bp.route('/shipments/<int:shipment_id>', methods=['DELETE'])
@require_api_key
def delete_shipment(shipment_id):
    shipment = Shipment.query.get_or_404(shipment_id)
    for item in shipment.items.all():
        db.session.delete(item)
    db.session.delete(shipment)
    db.session.commit()
    return jsonify({'message': 'Shipment deleted'})


@inventory_bp.route('/stock-by-store', methods=['GET'])
@require_api_key
def get_stock_by_store():
    store_id = request.args.get('store_id', type=int)

    query = db.session.query(
        StoreInventory.store_id,
        Store.name.label('store_name'),
        StoreInventory.product_name,
        StoreInventory.product_sku,
        StoreInventory.woo_product_id,
        func.max(StoreInventory.product_price).label('product_price'),
        func.sum(StoreInventory.quantity_sent).label('total_sent'),
        func.sum(StoreInventory.quantity_remaining).label('total_remaining'),
    ).join(Store, Store.id == StoreInventory.store_id)

    if store_id:
        query = query.filter(StoreInventory.store_id == store_id)

    query = query.group_by(
        StoreInventory.store_id,
        Store.name,
        StoreInventory.product_name,
        StoreInventory.product_sku,
        StoreInventory.woo_product_id,
    ).order_by(Store.name, StoreInventory.product_name)

    results = query.all()

    # Agrupar por tienda
    stores_map = {}
    for r in results:
        sid = r.store_id
        if sid not in stores_map:
            stores_map[sid] = {
                'store_id': sid,
                'store_name': r.store_name,
                'products': [],
                'total_sent': 0,
                'total_remaining': 0,
            }
        stores_map[sid]['products'].append({
            'product_name': r.product_name,
            'product_sku': r.product_sku,
            'woo_product_id': r.woo_product_id,
            'product_price': float(r.product_price) if r.product_price else 0,
            'total_sent': int(r.total_sent),
            'total_remaining': int(r.total_remaining),
        })
        stores_map[sid]['total_sent'] += int(r.total_sent)
        stores_map[sid]['total_remaining'] += int(r.total_remaining)

    return jsonify(list(stores_map.values()))


@inventory_bp.route('', methods=['GET'])
@require_api_key
def get_inventory():
    store_id = request.args.get('store_id', type=int)
    has_stock = request.args.get('has_stock')

    query = StoreInventory.query

    if store_id:
        query = query.filter_by(store_id=store_id)
    if has_stock and has_stock.lower() == 'true':
        query = query.filter(StoreInventory.quantity_remaining > 0)

    items = query.order_by(StoreInventory.created_at.desc()).all()
    return jsonify([i.to_dict() for i in items])


@inventory_bp.route('/<int:item_id>', methods=['GET'])
@require_api_key
def get_inventory_item(item_id):
    item = StoreInventory.query.get_or_404(item_id)
    return jsonify(item.to_dict())


@inventory_bp.route('/<int:item_id>', methods=['PUT'])
@require_api_key
def update_inventory(item_id):
    item = StoreInventory.query.get_or_404(item_id)
    data = request.get_json()

    # Validar longitud de campos de texto
    for field in ('product_name', 'product_sku'):
        if field in data and data[field] and len(str(data[field])) > 255:
            return jsonify({'error': f'{field} must be 255 characters or less'}), 400

    # Validar campos numericos
    for field in ('product_price', 'quantity_sent', 'quantity_remaining'):
        if field in data:
            try:
                val = float(data[field])
            except (ValueError, TypeError):
                return jsonify({'error': f'{field} must be a number'}), 400
            if val < 0:
                return jsonify({'error': f'{field} must not be negative'}), 400

    if 'product_name' in data:
        item.product_name = data['product_name']
    if 'product_sku' in data:
        item.product_sku = data['product_sku']
    if 'product_price' in data:
        item.product_price = float(data['product_price'])
    if 'quantity_sent' in data:
        item.quantity_sent = int(data['quantity_sent'])
    if 'quantity_remaining' in data:
        item.quantity_remaining = int(data['quantity_remaining'])
    if 'shipment_date' in data:
        if data['shipment_date']:
            try:
                item.shipment_date = date.fromisoformat(data['shipment_date'])
            except ValueError:
                return jsonify({'error': 'Invalid shipment_date format. Use YYYY-MM-DD'}), 400
        else:
            item.shipment_date = None
    if 'notes' in data:
        item.notes = data['notes']

    db.session.commit()
    return jsonify(item.to_dict())


@inventory_bp.route('/<int:item_id>', methods=['DELETE'])
@require_api_key
def delete_inventory(item_id):
    item = StoreInventory.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Inventory item deleted'})


# ─── Sales ────────────────────────────────────────────────────────────────────

def _parse_date(value, default=None):
    """Parsea una fecha ISO, retorna default si value es None."""
    if not value:
        return default if default is not None else date.today()
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


@sales_bp.route('', methods=['GET'])
@require_api_key
def get_sales():
    store_id = request.args.get('store_id', type=int)
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')

    query = StoreSale.query

    if store_id:
        query = query.filter_by(store_id=store_id)
    if date_from:
        try:
            query = query.filter(StoreSale.sale_date >= date.fromisoformat(date_from))
        except ValueError:
            return jsonify({'error': 'Invalid date_from format. Use YYYY-MM-DD'}), 400
    if date_to:
        try:
            query = query.filter(StoreSale.sale_date <= date.fromisoformat(date_to))
        except ValueError:
            return jsonify({'error': 'Invalid date_to format. Use YYYY-MM-DD'}), 400

    sales = query.order_by(StoreSale.sale_date.desc()).all()
    return jsonify([s.to_dict() for s in sales])


@sales_bp.route('/<int:sale_id>', methods=['GET'])
@require_api_key
def get_sale(sale_id):
    sale = StoreSale.query.get_or_404(sale_id)
    return jsonify(sale.to_dict())


@sales_bp.route('', methods=['POST'])
@require_api_key
def create_sale():
    data = request.get_json()
    if not data or not data.get('store_id') or not data.get('product_name'):
        return jsonify({'error': 'store_id and product_name are required'}), 400

    # Validar longitud de campos de texto
    for field in ('product_name', 'customer_name', 'payment_method'):
        if data.get(field) and len(str(data[field])) > 255:
            return jsonify({'error': f'{field} must be 255 characters or less'}), 400

    quantity = data.get('quantity', 1)
    unit_price = data.get('unit_price', 0)
    total_price = data.get('total_price', quantity * unit_price)

    # Validar que campos numericos sean positivos
    try:
        quantity = int(quantity)
        unit_price = float(unit_price)
        total_price = float(total_price)
    except (ValueError, TypeError):
        return jsonify({'error': 'quantity, unit_price and total_price must be numbers'}), 400
    if quantity <= 0:
        return jsonify({'error': 'quantity must be a positive number'}), 400
    if unit_price < 0 or total_price < 0:
        return jsonify({'error': 'unit_price and total_price must not be negative'}), 400

    # Validar fecha
    sale_date = _parse_date(data.get('sale_date'))
    if data.get('sale_date') and sale_date is None:
        return jsonify({'error': 'Invalid sale_date format. Use YYYY-MM-DD'}), 400

    # Decrementar inventario si se provee inventory_id
    inventory_id = data.get('inventory_id')
    if inventory_id:
        inv = StoreInventory.query.get(inventory_id)
        if inv:
            if inv.quantity_remaining < quantity:
                return jsonify({'error': 'Not enough inventory'}), 400
            inv.quantity_remaining -= quantity

    sale = StoreSale(
        store_id=data['store_id'],
        inventory_id=inventory_id,
        woo_product_id=data.get('woo_product_id'),
        product_name=data['product_name'],
        quantity=quantity,
        unit_price=unit_price,
        total_price=total_price,
        payment_method=data.get('payment_method', 'cash'),
        customer_name=data.get('customer_name'),
        sale_date=sale_date,
        notes=data.get('notes'),
    )
    db.session.add(sale)
    db.session.flush()

    # Crear registro de ingreso asociado
    income = Income(
        source='venta_tienda',
        description=f'Venta: {sale.product_name} x{sale.quantity}',
        amount=total_price,
        income_date=sale.sale_date,
        store_id=sale.store_id,
        reference_id=f'sale_{sale.id}',
        notes=sale.notes,
    )
    db.session.add(income)
    db.session.commit()
    return jsonify(sale.to_dict()), 201


@sales_bp.route('/<int:sale_id>', methods=['PUT'])
@require_api_key
def update_sale(sale_id):
    sale = StoreSale.query.get_or_404(sale_id)
    data = request.get_json()

    # Validar longitud de campos de texto
    for field in ('product_name', 'customer_name', 'payment_method'):
        if field in data and data[field] and len(str(data[field])) > 255:
            return jsonify({'error': f'{field} must be 255 characters or less'}), 400

    # Validar campos numericos
    for field in ('quantity', 'unit_price', 'total_price'):
        if field in data:
            try:
                val = float(data[field])
            except (ValueError, TypeError):
                return jsonify({'error': f'{field} must be a number'}), 400
            if field == 'quantity' and val <= 0:
                return jsonify({'error': 'quantity must be a positive number'}), 400
            if field in ('unit_price', 'total_price') and val < 0:
                return jsonify({'error': f'{field} must not be negative'}), 400

    if 'product_name' in data:
        sale.product_name = data['product_name']
    if 'quantity' in data:
        sale.quantity = int(data['quantity'])
    if 'unit_price' in data:
        sale.unit_price = float(data['unit_price'])
    if 'total_price' in data:
        sale.total_price = float(data['total_price'])
    if 'payment_method' in data:
        sale.payment_method = data['payment_method']
    if 'customer_name' in data:
        sale.customer_name = data['customer_name']
    if 'sale_date' in data:
        if data['sale_date']:
            parsed = _parse_date(data['sale_date'])
            if parsed is None:
                return jsonify({'error': 'Invalid sale_date format. Use YYYY-MM-DD'}), 400
            sale.sale_date = parsed
        else:
            sale.sale_date = None
    if 'notes' in data:
        sale.notes = data['notes']

    # Actualizar registro de ingreso asociado
    income = Income.query.filter_by(reference_id=f'sale_{sale.id}').first()
    if income:
        income.description = f'Venta: {sale.product_name} x{sale.quantity}'
        income.amount = sale.total_price
        income.income_date = sale.sale_date
        income.store_id = sale.store_id
        income.notes = sale.notes

    db.session.commit()
    return jsonify(sale.to_dict())


@sales_bp.route('/<int:sale_id>', methods=['DELETE'])
@require_api_key
def delete_sale(sale_id):
    sale = StoreSale.query.get_or_404(sale_id)
    # Restaurar inventario si hay enlace
    if sale.inventory_id:
        inv = StoreInventory.query.get(sale.inventory_id)
        if inv:
            inv.quantity_remaining += sale.quantity
    # Eliminar registro de ingreso asociado
    Income.query.filter_by(reference_id=f'sale_{sale.id}').delete()
    db.session.delete(sale)
    db.session.commit()
    return jsonify({'message': 'Sale deleted'})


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


# ─── Dashboard ────────────────────────────────────────────────────────────────

@dashboard_bp.route('/summary', methods=['GET'])
@require_api_key
def get_summary():
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    result = DashboardService.get_summary(date_from, date_to)
    return jsonify(result)


@dashboard_bp.route('/sales-by-store', methods=['GET'])
@require_api_key
def get_sales_by_store():
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    result = DashboardService.get_sales_by_store(date_from, date_to)
    return jsonify(result)


@dashboard_bp.route('/monthly-trend', methods=['GET'])
@require_api_key
def get_monthly_trend():
    months = request.args.get('months', 6, type=int)
    months = max(1, min(months, 24))
    result = DashboardService.get_monthly_trend(months)
    return jsonify(result)


@dashboard_bp.route('/inventory-status', methods=['GET'])
@require_api_key
def get_inventory_status():
    low_stock_threshold = request.args.get('threshold', 5, type=int)
    low_stock_threshold = max(1, min(low_stock_threshold, 100))
    result = DashboardService.get_inventory_status(low_stock_threshold)
    return jsonify(result)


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
