from datetime import datetime, timezone
from ..extensions import db


class ReadingSession(db.Model):
    __tablename__ = 'reading_sessions'

    id = db.Column(db.Integer, primary_key=True)
    wp_user_id = db.Column(db.Integer, nullable=False, index=True)
    reading_type_id = db.Column(db.Integer, db.ForeignKey('reading_types.id'), nullable=False)
    was_free_trial = db.Column(db.Boolean, default=False)
    credits_consumed = db.Column(db.Integer, default=0)
    user_input = db.Column(db.JSON)
    ai_response = db.Column(db.Text)
    status = db.Column(db.String(20), default='pending', nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            'id': self.id,
            'wp_user_id': self.wp_user_id,
            'reading_type_id': self.reading_type_id,
            'reading_type_name': self.reading_type.name if self.reading_type else None,
            'reading_type_slug': self.reading_type.slug if self.reading_type else None,
            'was_free_trial': self.was_free_trial,
            'credits_consumed': self.credits_consumed,
            'user_input': self.user_input,
            'ai_response': self.ai_response,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
