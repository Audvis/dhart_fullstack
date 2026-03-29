from flask import Blueprint, request, jsonify
from ..services.dashboard_service import DashboardService
from .auth import require_api_key

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/summary', methods=['GET'])
@require_api_key
def get_summary():
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    result = DashboardService.get_summary(date_from, date_to)
    return jsonify(result)


@dashboard_bp.route('/sales-by-store', methods=['GET'])
@require_api_key
def get_sales_by_store():
    date_from = request.args.get('date_from')
    date_to = request.args.get('date_to')
    result = DashboardService.get_sales_by_store(date_from, date_to)
    return jsonify(result)


@dashboard_bp.route('/monthly-trend', methods=['GET'])
@require_api_key
def get_monthly_trend():
    months = request.args.get('months', 6, type=int)
    months = max(1, min(months, 24))
    result = DashboardService.get_monthly_trend(months)
    return jsonify(result)


@dashboard_bp.route('/inventory-status', methods=['GET'])
@require_api_key
def get_inventory_status():
    low_stock_threshold = request.args.get('threshold', 5, type=int)
    low_stock_threshold = max(1, min(low_stock_threshold, 100))
    result = DashboardService.get_inventory_status(low_stock_threshold)
    return jsonify(result)
