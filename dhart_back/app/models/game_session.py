from datetime import datetime, timezone
from ..extensions import db


class GameSession(db.Model):
    __tablename__ = 'game_sessions'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, nullable=False, index=True)
    game_id = db.Column(db.Integer, db.ForeignKey('games.id'), nullable=False)
    status = db.Column(db.String(20), default='in_progress', nullable=False)
    score = db.Column(db.Integer, default=0)
    result = db.Column(db.String(20))
    points_earned = db.Column(db.Integer, default=0)
    credits_earned = db.Column(db.Integer, default=0)
    game_data = db.Column(db.JSON, default=dict)
    started_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'game_id': self.game_id,
            'game_name': self.game.name if self.game else None,
            'game_slug': self.game.slug if self.game else None,
            'status': self.status,
            'score': self.score,
            'result': self.result,
            'points_earned': self.points_earned,
            'credits_earned': self.credits_earned,
            'game_data': self.game_data,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
