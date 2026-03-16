from datetime import datetime, timezone
from ..extensions import db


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
