export interface Game {
  id: number;
  slug: string;
  name: string;
  description: string;
  game_type: string;
  config: GameConfig;
  points_reward: number;
  credits_reward: number;
  is_active: boolean;
  created_at: string;
}

export interface GameConfig {
  grid_size?: number;
  min_time_seconds?: number;
  max_possible_score?: number;
  bonus_score_threshold?: number;
  bonus_multiplier?: number;
  card_images?: string[];
  [key: string]: unknown;
}

export interface GameSession {
  id: number;
  wp_user_id: number;
  game_id: number;
  game_name: string | null;
  game_slug: string | null;
  status: 'in_progress' | 'completed' | 'abandoned';
  score: number;
  result: 'win' | 'lose' | 'partial' | null;
  points_earned: number;
  credits_earned: number;
  game_data: Record<string, unknown>;
  started_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface GameCompletePayload {
  score: number;
  result: 'win' | 'lose';
  game_data: Record<string, unknown>;
}

export interface GameCompleteResponse {
  session: GameSession;
  wallet: {
    points_balance: number;
    credits_balance: number;
    free_readings_remaining: number;
  };
}
