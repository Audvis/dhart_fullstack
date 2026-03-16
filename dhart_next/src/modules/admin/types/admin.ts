export interface Store {
  id: number;
  name: string;
  address?: string;
  city?: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StoreInventory {
  id: number;
  store_id: number;
  woo_product_id?: number;
  product_name: string;
  product_sku?: string;
  product_price: number;
  quantity_sent: number;
  quantity_remaining: number;
  shipment_date?: string;
  notes?: string;
  shipment_id?: number;
  created_at: string;
  store_name?: string;
}

export interface Shipment {
  id: number;
  store_id: number;
  store_name?: string;
  shipment_date: string;
  notes?: string;
  created_at: string;
  item_count: number;
  total_units: number;
  total_remaining: number;
  items?: StoreInventory[];
}

export interface StoreSale {
  id: number;
  store_id: number;
  inventory_id?: number;
  woo_product_id?: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  payment_method: string;
  customer_name?: string;
  sale_date: string;
  notes?: string;
  created_at: string;
  store_name?: string;
}

export interface Expense {
  id: number;
  category: string;
  description: string;
  amount: number;
  expense_date: string;
  store_id?: number;
  receipt_url?: string;
  notes?: string;
  created_at: string;
  store_name?: string;
}

export interface Income {
  id: number;
  source: string;
  description: string;
  amount: number;
  income_date: string;
  store_id?: number;
  reference_id?: string;
  notes?: string;
  created_at: string;
  store_name?: string;
}

export interface DashboardSummary {
  total_store_sales: number;
  total_expenses: number;
  total_income: number;
  net_profit: number;
  sale_count: number;
  date_from: string;
  date_to: string;
}

export interface SalesByStore {
  store_id: number;
  store_name: string;
  total_sales: number;
  sale_count: number;
}

export interface MonthlyTrend {
  month: string;
  sales: number;
  expenses: number;
}

export interface StoreStockProduct {
  product_name: string;
  product_sku?: string;
  woo_product_id?: number;
  product_price: number;
  total_sent: number;
  total_remaining: number;
}

export interface StoreStock {
  store_id: number;
  store_name: string;
  products: StoreStockProduct[];
  total_sent: number;
  total_remaining: number;
}

export interface InventoryStatus {
  total_items: number;
  low_stock_count: number;
  out_of_stock_count: number;
  low_stock_items: StoreInventory[];
}
