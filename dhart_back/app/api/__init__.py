from .stores import stores_bp
from .inventory import inventory_bp
from .sales import sales_bp
from .expenses import expenses_bp
from .income import income_bp
from .dashboard import dashboard_bp
from .woocommerce import woocommerce_bp


def register_blueprints(app):
    app.register_blueprint(stores_bp, url_prefix='/api/stores')
    app.register_blueprint(inventory_bp, url_prefix='/api/inventory')
    app.register_blueprint(sales_bp, url_prefix='/api/sales')
    app.register_blueprint(expenses_bp, url_prefix='/api/expenses')
    app.register_blueprint(income_bp, url_prefix='/api/income')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(woocommerce_bp, url_prefix='/api/woocommerce')
