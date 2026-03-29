'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as storesService from '../services/stores_service';
import { type Store } from '../types/admin';

export function useStores(active?: boolean) {
  return useQuery({
    queryKey: ['admin-stores', active],
    queryFn: () => storesService.getStores(active),
  });
}

export function useStore(id: number) {
  return useQuery({
    queryKey: ['admin-store', id],
    queryFn: () => storesService.getStore(id),
    enabled: id > 0,
  });
}

export function useCreateStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Store>) => storesService.createStore(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
    },
  });
}

export function useUpdateStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Store> }) =>
      storesService.updateStore(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
    },
  });
}

export function useDeleteStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => storesService.deleteStore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
    },
  });
}
