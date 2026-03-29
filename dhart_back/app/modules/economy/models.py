from datetime import datetime, timezone
from ...extensions import db


class UserWallet(db.Model):
    __tablename__ = 'user_wallets'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, unique=True, nullable=False, index=True)
    points_balance = db.Column(db.Integer, default=0, nullable=False)
    credits_balance = db.Column(db.Integer, default=0, nullable=False)
    free_readings_used = db.Column(db.Integer, default=0, nullable=False)
    free_readings_limit = db.Column(db.Integer, default=3, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime,
                           default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'points_balance': self.points_balance,
            'credits_balance': self.credits_balance,
            'free_readings_used': self.free_readings_used,
            'free_readings_limit': self.free_readings_limit,
            'free_readings_remaining': self.free_readings_limit - self.free_readings_used,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class PointTransaction(db.Model):
    __tablename__ = 'point_transactions'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, nullable=False, index=True)
    amount = db.Column(db.Integer, nullable=False)
    balance_after = db.Column(db.Integer, nullable=False)
    transaction_type = db.Column(db.String(50), nullable=False)
    reference_type = db.Column(db.String(50))
    reference_id = db.Column(db.Integer)
    description = db.Column(db.String(300))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'amount': self.amount,
            'balance_after': self.balance_after,
            'transaction_type': self.transaction_type,
            'reference_type': self.reference_type,
            'reference_id': self.reference_id,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class CreditTransaction(db.Model):
    __tablename__ = 'credit_transactions'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, nullable=False, index=True)
    amount = db.Column(db.Integer, nullable=False)
    balance_after = db.Column(db.Integer, nullable=False)
    transaction_type = db.Column(db.String(50), nullable=False)
    reference_type = db.Column(db.String(50))
    reference_id = db.Column(db.Integer)
    description = db.Column(db.String(300))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'amount': self.amount,
            'balance_after': self.balance_after,
            'transaction_type': self.transaction_type,
            'reference_type': self.reference_type,
            'reference_id': self.reference_id,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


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
