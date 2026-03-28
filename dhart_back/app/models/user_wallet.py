from datetime import datetime, timezone
from ..extensions import db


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
