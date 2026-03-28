'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as gamesService from '../services/games_service';
import { GameCompletePayload } from '../types/games';

export function useGames() {
  return useQuery({
    queryKey: ['games'],
    queryFn: () => gamesService.getGames(),
  });
}

export function useGame(gameId: number) {
  return useQuery({
    queryKey: ['games', gameId],
    queryFn: () => gamesService.getGame(gameId),
    enabled: !!gameId,
  });
}

export function useStartGame() {
  return useMutation({
    mutationFn: (gameId: number) => gamesService.startSession(gameId),
  });
}

export function useCompleteGame() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, data }: { sessionId: number; data: GameCompletePayload }) =>
      gamesService.completeSession(sessionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['economy', 'wallet'] });
      queryClient.invalidateQueries({ queryKey: ['games', 'history'] });
    },
  });
}

export function useGameHistory(params?: {
  page?: number;
  per_page?: number;
  game_id?: number;
}) {
  return useQuery({
    queryKey: ['games', 'history', params],
    queryFn: () => gamesService.getGameHistory(params),
  });
}
