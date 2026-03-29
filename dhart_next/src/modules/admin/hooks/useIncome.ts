'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as incomeService from '../services/income_service';
import { type Income } from '../types/admin';

export function useIncomes(params?: {
  source?: string;
  date_from?: string;
  date_to?: string;
  store_id?: number;
}) {
  return useQuery({
    queryKey: ['admin-income', params],
    queryFn: () => incomeService.getIncomes(params),
  });
}

export function useCreateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Income>) => incomeService.createIncome(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-income'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
}

export function useUpdateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Income> }) =>
      incomeService.updateIncome(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-income'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
}

export function useDeleteIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => incomeService.deleteIncome(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-income'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });
}
