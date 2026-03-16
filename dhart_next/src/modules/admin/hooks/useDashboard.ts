'use client';

import { useQuery } from '@tanstack/react-query';
import * as dashboardService from '../services/dashboard_service';

export function useDashboardSummary(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: ['admin-dashboard', 'summary', dateFrom, dateTo],
    queryFn: () => dashboardService.getDashboardSummary(dateFrom, dateTo),
  });
}

export function useSalesByStore(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: ['admin-dashboard', 'sales-by-store', dateFrom, dateTo],
    queryFn: () => dashboardService.getSalesByStore(dateFrom, dateTo),
  });
}

export function useMonthlyTrend(months?: number) {
  return useQuery({
    queryKey: ['admin-dashboard', 'monthly-trend', months],
    queryFn: () => dashboardService.getMonthlyTrend(months),
  });
}

export function useInventoryStatus(threshold?: number) {
  return useQuery({
    queryKey: ['admin-dashboard', 'inventory-status', threshold],
    queryFn: () => dashboardService.getInventoryStatus(threshold),
  });
}
