from datetime import datetime, timezone, date as date_type
from ...extensions import db


class Store(db.Model):
    __tablename__ = 'stores'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    address = db.Column(db.String(500))
    city = db.Column(db.String(100))
    phone = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    inventory = db.relationship('StoreInventory', backref='store', lazy='dynamic')
    sales = db.relationship('StoreSale', backref='store', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'address': self.address,
            'city': self.city,
            'phone': self.phone,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class Shipment(db.Model):
    __tablename__ = 'shipments'

    id = db.Column(db.Integer, primary_key=True)
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=False)
    shipment_date = db.Column(db.Date, default=lambda: date_type.today())
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    store = db.relationship('Store', backref='shipments')
    items = db.relationship('StoreInventory', backref='shipment', lazy='dynamic')

    def to_dict(self, include_items=False):
        result = {
            'id': self.id,
            'store_id': self.store_id,
            'store_name': self.store.name if self.store else None,
            'shipment_date': self.shipment_date.isoformat() if self.shipment_date else None,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'item_count': self.items.count(),
            'total_units': sum(i.quantity_sent for i in self.items),
            'total_remaining': sum(i.quantity_remaining for i in self.items),
        }
        if include_items:
            result['items'] = [i.to_dict() for i in self.items.all()]
        return result


class StoreInventory(db.Model):
    __tablename__ = 'store_inventory'

    id = db.Column(db.Integer, primary_key=True)
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=False)
    shipment_id = db.Column(db.Integer, db.ForeignKey('shipments.id'), nullable=True)
    woo_product_id = db.Column(db.Integer)
    product_name = db.Column(db.String(300), nullable=False)
    product_sku = db.Column(db.String(100))
    product_price = db.Column(db.Float, default=0)
    quantity_sent = db.Column(db.Integer, default=0)
    quantity_remaining = db.Column(db.Integer, default=0)
    shipment_date = db.Column(db.Date)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    sales = db.relationship('StoreSale', backref='inventory_item', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'store_id': self.store_id,
            'shipment_id': self.shipment_id,
            'woo_product_id': self.woo_product_id,
            'product_name': self.product_name,
            'product_sku': self.product_sku,
            'product_price': self.product_price,
            'quantity_sent': self.quantity_sent,
            'quantity_remaining': self.quantity_remaining,
            'shipment_date': self.shipment_date.isoformat() if self.shipment_date else None,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'store_name': self.store.name if self.store else None,
        }


class StoreSale(db.Model):
    __tablename__ = 'store_sales'

    id = db.Column(db.Integer, primary_key=True)
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=False)
    inventory_id = db.Column(db.Integer, db.ForeignKey('store_inventory.id'), nullable=True)
    woo_product_id = db.Column(db.Integer)
    product_name = db.Column(db.String(300), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    payment_method = db.Column(db.String(50), default='cash')
    customer_name = db.Column(db.String(200))
    sale_date = db.Column(db.Date, default=lambda: datetime.now(timezone.utc).date())
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'store_id': self.store_id,
            'inventory_id': self.inventory_id,
            'woo_product_id': self.woo_product_id,
            'product_name': self.product_name,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
            'payment_method': self.payment_method,
            'customer_name': self.customer_name,
            'sale_date': self.sale_date.isoformat() if self.sale_date else None,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'store_name': self.store.name if self.store else None,
        }


class Expense(db.Model):
    __tablename__ = 'expenses'

    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(500), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    expense_date = db.Column(db.Date, default=lambda: datetime.now(timezone.utc).date())
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=True)
    receipt_url = db.Column(db.String(500))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    store = db.relationship('Store', backref='expenses')

    def to_dict(self):
        return {
            'id': self.id,
            'category': self.category,
            'description': self.description,
            'amount': self.amount,
            'expense_date': self.expense_date.isoformat() if self.expense_date else None,
            'store_id': self.store_id,
            'receipt_url': self.receipt_url,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'store_name': self.store.name if self.store else None,
        }


class Income(db.Model):
    __tablename__ = 'incomes'

    id = db.Column(db.Integer, primary_key=True)
    source = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(500), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    income_date = db.Column(db.Date, default=lambda: datetime.now(timezone.utc).date())
    store_id = db.Column(db.Integer, db.ForeignKey('stores.id'), nullable=True)
    reference_id = db.Column(db.String(100))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    store = db.relationship('Store', backref='incomes')

    def to_dict(self):
        return {
            'id': self.id,
            'source': self.source,
            'description': self.description,
            'amount': self.amount,
            'income_date': self.income_date.isoformat() if self.income_date else None,
            'store_id': self.store_id,
            'reference_id': self.reference_id,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'store_name': self.store.name if self.store else None,
        }
