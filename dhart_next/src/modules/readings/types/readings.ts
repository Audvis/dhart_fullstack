export interface ReadingType {
  id: number;
  slug: string;
  name: string;
  description: string;
  credits_cost: number;
  is_free_trial_eligible: boolean;
  is_active: boolean;
  created_at: string;
}

export interface ReadingSession {
  id: number;
  wp_user_id: number;
  reading_type_id: number;
  reading_type_name: string | null;
  reading_type_slug: string | null;
  was_free_trial: boolean;
  credits_consumed: number;
  user_input: Record<string, string>;
  ai_response: string | null;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
}

export interface ReadingRequestPayload {
  reading_type_id: number;
  user_input: Record<string, string>;
}

export interface ReadingResponse {
  session: ReadingSession;
  wallet: {
    points_balance: number;
    credits_balance: number;
    free_readings_remaining: number;
  };
}

export interface InsufficientCreditsError {
  error: string;
  free_remaining: number;
  credits_balance: number;
  credits_needed: number;
}
