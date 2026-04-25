export interface UserWallet {
  id: number;
  wp_user_id: number;
  points_balance: number;
  credits_balance: number;
  free_readings_used: number;
  free_readings_limit: number;
  free_readings_remaining: number;
  created_at: string;
  updated_at: string;
}

export interface PointTransaction {
  id: number;
  wp_user_id: number;
  amount: number;
  balance_after: number;
  transaction_type: 'game_reward' | 'redemption' | 'system_adjustment';
  reference_type: string | null;
  reference_id: number | null;
  description: string;
  created_at: string;
}

export interface CreditTransaction {
  id: number;
  wp_user_id: number;
  amount: number;
  balance_after: number;
  transaction_type: 'game_reward' | 'purchase' | 'reading_consumption' | 'system_adjustment';
  reference_type: string | null;
  reference_id: number | null;
  description: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  transactions: T[];
  total: number;
  page: number;
  pages: number;
}
