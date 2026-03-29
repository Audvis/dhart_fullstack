'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as inventoryService from '../services/inventory_service';
import { type StoreInventory } from '../types/admin';

export function useShipments(storeId?: number) {
  return useQuery({
    queryKey: ['admin-shipments', storeId],
    queryFn: () => inventoryService.getShipments(storeId),
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: inventoryService.BatchShipmentPayload) =>
      inventoryService.createShipment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-shipments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
    },
  });
}

export function useDeleteShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => inventoryService.deleteShipment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-shipments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
    },
  });
}

export function useStockByStore(storeId?: number) {
  return useQuery({
    queryKey: ['admin-stock-by-store', storeId],
    queryFn: () => inventoryService.getStockByStore(storeId),
  });
}

export function useInventory(storeId?: number, hasStock?: boolean) {
  return useQuery({
    queryKey: ['admin-inventory', storeId, hasStock],
    queryFn: () => inventoryService.getInventory(storeId, hasStock),
  });
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<StoreInventory>) => inventoryService.createInventoryItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin-shipments'] });
    },
  });
}

export function useUpdateInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<StoreInventory> }) =>
      inventoryService.updateInventoryItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin-shipments'] });
    },
  });
}

export function useDeleteInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => inventoryService.deleteInventoryItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin-shipments'] });
    },
  });
}
