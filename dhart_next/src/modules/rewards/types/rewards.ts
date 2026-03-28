export interface CreditPackage {
  id: string;
  credits: number;
  price: number;
  currency: string;
  label: string;
}

export interface CreditPurchase {
  id: number;
  wp_user_id: number;
  credits_amount: number;
  price_paid: number;
  currency: string;
  payment_method: string;
  woo_order_id: number | null;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  created_at: string;
}

export interface RedemptionProduct {
  woo_product_id: number;
  name: string;
  price: number;
  points_cost: number;
  image: string;
  permalink: string;
}

export interface PointRedemption {
  id: number;
  wp_user_id: number;
  redemption_type: 'product' | 'discount_code';
  points_spent: number;
  woo_product_id: number | null;
  product_name: string | null;
  discount_code: string | null;
  discount_amount: number | null;
  status: 'pending' | 'fulfilled' | 'cancelled';
  notes: string | null;
  created_at: string;
}
