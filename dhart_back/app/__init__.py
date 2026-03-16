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

    # Create tables
    with app.app_context():
        db.create_all()

    return app
