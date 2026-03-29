from flask import Blueprint, request, jsonify
from ..extensions import db
from ..models.store import Store
from .auth import require_api_key

stores_bp = Blueprint('stores', __name__)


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
