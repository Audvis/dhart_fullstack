'use client';

import { useQuery } from '@tanstack/react-query';
import * as economyService from '../services/economy_service';

export function useWallet() {
  return useQuery({
    queryKey: ['economy', 'wallet'],
    queryFn: () => economyService.getWallet(),
  });
}

export function usePointsHistory(params?: {
  page?: number;
  per_page?: number;
  transaction_type?: string;
}) {
  return useQuery({
    queryKey: ['economy', 'points-history', params],
    queryFn: () => economyService.getPointsHistory(params),
  });
}

export function useCreditsHistory(params?: {
  page?: number;
  per_page?: number;
  transaction_type?: string;
}) {
  return useQuery({
    queryKey: ['economy', 'credits-history', params],
    queryFn: () => economyService.getCreditsHistory(params),
  });
}
