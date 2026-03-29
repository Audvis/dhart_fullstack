import os
from flask import Flask
from flask_cors import CORS
from .config import Config
from .extensions import db, migrate


def _validate_cors_origins(origins):
    """Filtra origenes CORS: en produccion solo permite HTTPS (excepto localhost para dev)."""
    env = os.getenv('FLASK_ENV', 'production')
    if env == 'development':
        return origins
    validated = []
    for origin in origins:
        origin = origin.strip()
        if origin.startswith('https://') or 'localhost' in origin or '127.0.0.1' in origin:
            validated.append(origin)
    return validated if validated else ['https://localhost']


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    raw_origins = app.config.get('CORS_ORIGINS', ['http://localhost:3000'])
    CORS(app, origins=_validate_cors_origins(raw_origins))
    db.init_app(app)
    migrate.init_app(app, db)

    # Register blueprints
    from .api import register_blueprints
    register_blueprints(app)

    # Import all models so SQLAlchemy knows about them
    from .models import store, store_inventory, store_sale, shipment, expense, income  # noqa: F401
    from .models import user_wallet, point_transaction, credit_transaction  # noqa: F401
    from .models import game, game_session  # noqa: F401
    from .models import reading_type, reading_session  # noqa: F401
    from .models import credit_purchase, point_redemption  # noqa: F401

    # Create tables
    with app.app_context():
        db.create_all()

    return app
