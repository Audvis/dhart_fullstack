import requests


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
