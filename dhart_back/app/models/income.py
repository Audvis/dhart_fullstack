from datetime import datetime, timezone
from ..extensions import db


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
