from datetime import datetime, timezone
from ..extensions import db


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
