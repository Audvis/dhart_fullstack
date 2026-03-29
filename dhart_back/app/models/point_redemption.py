from datetime import datetime, timezone
from ..extensions import db


class PointRedemption(db.Model):
    __tablename__ = 'point_redemptions'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, nullable=False, index=True)
    redemption_type = db.Column(db.String(50), nullable=False)
    points_spent = db.Column(db.Integer, nullable=False)
    woo_product_id = db.Column(db.Integer)
    product_name = db.Column(db.String(300))
    discount_code = db.Column(db.String(100))
    discount_amount = db.Column(db.Float)
    status = db.Column(db.String(20), default='pending', nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'redemption_type': self.redemption_type,
            'points_spent': self.points_spent,
            'woo_product_id': self.woo_product_id,
            'product_name': self.product_name,
            'discount_code': self.discount_code,
            'discount_amount': self.discount_amount,
            'status': self.status,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
