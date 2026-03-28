'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as rewardsService from '../services/rewards_service';

export function useCreditPackages() {
  return useQuery({
    queryKey: ['credits', 'packages'],
    queryFn: () => rewardsService.getCreditPackages(),
  });
}

export function usePurchaseCredits() {
  return useMutation({
    mutationFn: (packageId: string) => rewardsService.purchaseCredits(packageId),
  });
}

export function usePurchaseHistory() {
  return useQuery({
    queryKey: ['credits', 'purchases'],
    queryFn: () => rewardsService.getPurchaseHistory(),
  });
}

export function useRewardsCatalog() {
  return useQuery({
    queryKey: ['rewards', 'catalog'],
    queryFn: () => rewardsService.getRewardsCatalog(),
  });
}

export function useRedeemPoints() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rewardsService.redeemPoints,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['economy', 'wallet'] });
      queryClient.invalidateQueries({ queryKey: ['rewards', 'redemptions'] });
    },
  });
}

export function useRedemptionHistory() {
  return useQuery({
    queryKey: ['rewards', 'redemptions'],
    queryFn: () => rewardsService.getRedemptionHistory(),
  });
}
