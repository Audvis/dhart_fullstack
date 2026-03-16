from datetime import datetime, timezone
from ..extensions import db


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
