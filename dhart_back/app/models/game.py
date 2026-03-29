from datetime import datetime, timezone
from ..extensions import db


class Game(db.Model):
    __tablename__ = 'games'

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    game_type = db.Column(db.String(50), nullable=False)
    config = db.Column(db.JSON, default=dict)
    points_reward = db.Column(db.Integer, default=0)
    credits_reward = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    sessions = db.relationship('GameSession', backref='game', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'slug': self.slug,
            'name': self.name,
            'description': self.description,
            'game_type': self.game_type,
            'config': self.config,
            'points_reward': self.points_reward,
            'credits_reward': self.credits_reward,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
