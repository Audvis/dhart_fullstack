from datetime import datetime, timezone, date as date_type
from ..extensions import db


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
