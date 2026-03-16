from datetime import date
from flask import Blueprint, request, jsonify
from sqlalchemy import func
from ..extensions import db
from ..models.store import Store
from ..models.shipment import Shipment
from ..models.store_inventory import StoreInventory
from .auth import require_api_key

inventory_bp = Blueprint('inventory', __name__)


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

    shipment_date_str = data.get('shipment_date')
    shipment_d = date.fromisoformat(shipment_date_str) if shipment_date_str else date.today()

    shipment = Shipment(
        store_id=store_id,
        shipment_date=shipment_d,
        notes=data.get('notes'),
    )
    db.session.add(shipment)
    db.session.flush()  # Get shipment.id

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

    # Group by store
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

    if 'product_name' in data:
        item.product_name = data['product_name']
    if 'product_sku' in data:
        item.product_sku = data['product_sku']
    if 'product_price' in data:
        item.product_price = data['product_price']
    if 'quantity_sent' in data:
        item.quantity_sent = data['quantity_sent']
    if 'quantity_remaining' in data:
        item.quantity_remaining = data['quantity_remaining']
    if 'shipment_date' in data:
        item.shipment_date = date.fromisoformat(data['shipment_date']) if data['shipment_date'] else None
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
