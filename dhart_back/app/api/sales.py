from datetime import date
from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models.store_sale import StoreSale
from ..models.store_inventory import StoreInventory
from ..models.income import Income
from .auth import require_api_key

sales_bp = Blueprint('sales', __name__)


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

    # Decrement inventory if inventory_id provided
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

    # Create associated income record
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

    # Update associated income record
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
    # Restore inventory if linked
    if sale.inventory_id:
        inv = StoreInventory.query.get(sale.inventory_id)
        if inv:
            inv.quantity_remaining += sale.quantity
    # Delete associated income record
    Income.query.filter_by(reference_id=f'sale_{sale.id}').delete()
    db.session.delete(sale)
    db.session.commit()
    return jsonify({'message': 'Sale deleted'})
