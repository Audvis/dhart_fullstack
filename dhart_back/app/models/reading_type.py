from datetime import datetime, timezone
from ..extensions import db


class ReadingType(db.Model):
    __tablename__ = 'reading_types'

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    credits_cost = db.Column(db.Integer, default=1, nullable=False)
    is_free_trial_eligible = db.Column(db.Boolean, default=True)
    system_prompt = db.Column(db.Text, nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    sessions = db.relationship('ReadingSession', backref='reading_type', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'slug': self.slug,
            'name': self.name,
            'description': self.description,
            'credits_cost': self.credits_cost,
            'is_free_trial_eligible': self.is_free_trial_eligible,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
