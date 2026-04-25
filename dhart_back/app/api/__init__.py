from ..modules.economy import economy_bp, credit_purchases_bp, redemptions_bp
from ..modules.games import games_bp
from ..modules.readings import readings_bp


def register_blueprints(app):
    app.register_blueprint(economy_bp, url_prefix='/api/economy')
    app.register_blueprint(games_bp, url_prefix='/api/games')
    app.register_blueprint(readings_bp, url_prefix='/api/readings')
    app.register_blueprint(credit_purchases_bp, url_prefix='/api/credits')
    app.register_blueprint(redemptions_bp, url_prefix='/api/redemptions')
