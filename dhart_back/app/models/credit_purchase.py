from datetime import datetime, timezone
from ..extensions import db


class CreditPurchase(db.Model):
    __tablename__ = 'credit_purchases'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, nullable=False, index=True)
    credits_amount = db.Column(db.Integer, nullable=False)
    price_paid = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(3), default='USD')
    payment_method = db.Column(db.String(50), default='woocommerce')
    woo_order_id = db.Column(db.Integer)
    status = db.Column(db.String(20), default='pending', nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'credits_amount': self.credits_amount,
            'price_paid': self.price_paid,
            'currency': self.currency,
            'payment_method': self.payment_method,
            'woo_order_id': self.woo_order_id,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
