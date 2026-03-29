import requests
from datetime import date, timedelta
from sqlalchemy import func, extract
from ...extensions import db
from .models import StoreSale, Expense, Income, Store, StoreInventory


class DashboardService:
    @staticmethod
    def get_summary(date_from: str = None, date_to: str = None) -> dict:
        start = date.fromisoformat(date_from) if date_from else date.today().replace(day=1)
        end = date.fromisoformat(date_to) if date_to else date.today()

        total_sales = db.session.query(
            func.coalesce(func.sum(StoreSale.total_price), 0)
        ).filter(
            StoreSale.sale_date >= start,
            StoreSale.sale_date <= end,
        ).scalar()

        total_expenses = db.session.query(
            func.coalesce(func.sum(Expense.amount), 0)
        ).filter(
            Expense.expense_date >= start,
            Expense.expense_date <= end,
        ).scalar()

        total_income = db.session.query(
            func.coalesce(func.sum(Income.amount), 0)
        ).filter(
            Income.income_date >= start,
            Income.income_date <= end,
        ).scalar()

        sale_count = db.session.query(
            func.count(StoreSale.id)
        ).filter(
            StoreSale.sale_date >= start,
            StoreSale.sale_date <= end,
        ).scalar()

        return {
            'total_store_sales': float(total_sales),
            'total_expenses': float(total_expenses),
            'total_income': float(total_income),
            'net_profit': float(total_sales) + float(total_income) - float(total_expenses),
            'sale_count': sale_count,
            'date_from': start.isoformat(),
            'date_to': end.isoformat(),
        }

    @staticmethod
    def get_sales_by_store(date_from: str = None, date_to: str = None) -> list:
        start = date.fromisoformat(date_from) if date_from else date.today().replace(day=1)
        end = date.fromisoformat(date_to) if date_to else date.today()

        results = db.session.query(
            Store.id,
            Store.name,
            func.coalesce(func.sum(StoreSale.total_price), 0).label('total'),
            func.count(StoreSale.id).label('count'),
        ).outerjoin(StoreSale, db.and_(
            Store.id == StoreSale.store_id,
            StoreSale.sale_date >= start,
            StoreSale.sale_date <= end,
        )).filter(
            Store.is_active == True,
        ).group_by(Store.id, Store.name).all()

        return [
            {
                'store_id': r.id,
                'store_name': r.name,
                'total_sales': float(r.total),
                'sale_count': r.count,
            }
            for r in results
        ]

    @staticmethod
    def get_monthly_trend(months: int = 6) -> list:
        today = date.today()
        start = today.replace(day=1) - timedelta(days=30 * (months - 1))
        start = start.replace(day=1)

        # Ventas por mes
        sales = db.session.query(
            extract('year', StoreSale.sale_date).label('year'),
            extract('month', StoreSale.sale_date).label('month'),
            func.coalesce(func.sum(StoreSale.total_price), 0).label('total'),
        ).filter(
            StoreSale.sale_date >= start,
        ).group_by('year', 'month').all()

        # Gastos por mes
        expenses = db.session.query(
            extract('year', Expense.expense_date).label('year'),
            extract('month', Expense.expense_date).label('month'),
            func.coalesce(func.sum(Expense.amount), 0).label('total'),
        ).filter(
            Expense.expense_date >= start,
        ).group_by('year', 'month').all()

        # Combinar en datos mensuales
        monthly = {}
        for s in sales:
            key = f"{int(s.year)}-{int(s.month):02d}"
            monthly.setdefault(key, {'month': key, 'sales': 0, 'expenses': 0})
            monthly[key]['sales'] = float(s.total)

        for e in expenses:
            key = f"{int(e.year)}-{int(e.month):02d}"
            monthly.setdefault(key, {'month': key, 'sales': 0, 'expenses': 0})
            monthly[key]['expenses'] = float(e.total)

        return sorted(monthly.values(), key=lambda x: x['month'])

    @staticmethod
    def get_inventory_status(low_stock_threshold: int = 5) -> dict:
        total_items = StoreInventory.query.count()

        low_stock = StoreInventory.query.filter(
            StoreInventory.quantity_remaining > 0,
            StoreInventory.quantity_remaining <= low_stock_threshold,
        ).all()

        out_of_stock = StoreInventory.query.filter(
            StoreInventory.quantity_remaining == 0,
        ).count()

        return {
            'total_items': total_items,
            'low_stock_count': len(low_stock),
            'out_of_stock_count': out_of_stock,
            'low_stock_items': [i.to_dict() for i in low_stock],
        }


class WooCommerceService:
    def __init__(self, url: str, consumer_key: str, consumer_secret: str):
        self.base_url = f"{url}/wp-json/wc/v3"
        self.auth = (consumer_key, consumer_secret)

    def get_products(self, params: dict = None) -> list:
        response = requests.get(
            f"{self.base_url}/products",
            params=params or {},
            auth=self.auth,
            timeout=15,
        )
        response.raise_for_status()
        return response.json()

    def get_product(self, product_id: int) -> dict:
        response = requests.get(
            f"{self.base_url}/products/{product_id}",
            auth=self.auth,
            timeout=15,
        )
        response.raise_for_status()
        return response.json()

    def get_orders(self, params: dict = None) -> list:
        response = requests.get(
            f"{self.base_url}/orders",
            params=params or {},
            auth=self.auth,
            timeout=15,
        )
        response.raise_for_status()
        return response.json()

    def create_order(self, data: dict) -> dict:
        response = requests.post(
            f"{self.base_url}/orders",
            json=data,
            auth=self.auth,
            timeout=15,
        )
        response.raise_for_status()
        return response.json()

    def create_coupon(self, data: dict) -> dict:
        response = requests.post(
            f"{self.base_url}/coupons",
            json=data,
            auth=self.auth,
            timeout=15,
        )
        response.raise_for_status()
        return response.json()
