from ..modules.admin import stores_bp, inventory_bp, sales_bp, expenses_bp, income_bp, dashboard_bp, woocommerce_bp
from ..modules.economy import economy_bp, credit_purchases_bp, redemptions_bp
from ..modules.games import games_bp
from ..modules.readings import readings_bp


def register_blueprints(app):
    app.register_blueprint(stores_bp, url_prefix='/api/stores')
    app.register_blueprint(inventory_bp, url_prefix='/api/inventory')
    app.register_blueprint(sales_bp, url_prefix='/api/sales')
    app.register_blueprint(expenses_bp, url_prefix='/api/expenses')
    app.register_blueprint(income_bp, url_prefix='/api/income')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(woocommerce_bp, url_prefix='/api/woocommerce')
    app.register_blueprint(economy_bp, url_prefix='/api/economy')
    app.register_blueprint(games_bp, url_prefix='/api/games')
    app.register_blueprint(readings_bp, url_prefix='/api/readings')
    app.register_blueprint(credit_purchases_bp, url_prefix='/api/credits')
    app.register_blueprint(redemptions_bp, url_prefix='/api/redemptions')
