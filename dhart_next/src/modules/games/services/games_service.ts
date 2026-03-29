import {
  type Game,
  type GameSession,
  type GameCompletePayload,
  type GameCompleteResponse,
} from '../types/games';
import { fetchUserApi } from '@/src/modules/economy/services/user_api';
import { type PaginatedResponse } from '@/src/modules/economy/types/economy';

export async function getGames(): Promise<Game[]> {
  return fetchUserApi<Game[]>('games/');
}

export async function getGame(gameId: number): Promise<Game> {
  return fetchUserApi<Game>(`games/${gameId}`);
}

export async function startSession(gameId: number): Promise<GameSession> {
  return fetchUserApi<GameSession>('games/sessions', {
    method: 'POST',
    body: JSON.stringify({ game_id: gameId }),
  });
}

export async function completeSession(
  sessionId: number,
  data: GameCompletePayload,
): Promise<GameCompleteResponse> {
  return fetchUserApi<GameCompleteResponse>(`games/sessions/${sessionId}/complete`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function getGameHistory(params?: {
  page?: number;
  per_page?: number;
  game_id?: number;
  status?: string;
}): Promise<PaginatedResponse<GameSession> & { sessions: GameSession[] }> {
  const searchParams = new URLSearchParams();
  if (params?.page) {
    searchParams.set('page', String(params.page));
  }
  if (params?.per_page) {
    searchParams.set('per_page', String(params.per_page));
  }
  if (params?.game_id) {
    searchParams.set('game_id', String(params.game_id));
  }
  if (params?.status) {
    searchParams.set('status', params.status);
  }
  const query = searchParams.toString();
  return fetchUserApi(`games/sessions${query ? `?${query}` : ''}`);
}
