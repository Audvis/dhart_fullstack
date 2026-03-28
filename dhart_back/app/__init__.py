from flask import Flask
from flask_cors import CORS
from .config import Config
from .extensions import db, migrate


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Extensions
    CORS(app, origins=app.config.get('CORS_ORIGINS', ['http://localhost:3000']))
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
