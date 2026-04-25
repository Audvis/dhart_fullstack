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
