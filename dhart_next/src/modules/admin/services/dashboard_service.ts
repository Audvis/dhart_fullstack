import {
  type DashboardSummary,
  type SalesByStore,
  type MonthlyTrend,
  type InventoryStatus,
} from '../types/admin';
import { fetchAdminApi } from './admin_api';

export async function getDashboardSummary(
  dateFrom?: string,
  dateTo?: string,
): Promise<DashboardSummary> {
  const params = new URLSearchParams();
  if (dateFrom) {
    params.set('date_from', dateFrom);
  }
  if (dateTo) {
    params.set('date_to', dateTo);
  }
  const query = params.toString();
  return fetchAdminApi<DashboardSummary>(`dashboard/summary${query ? `?${query}` : ''}`);
}

export async function getSalesByStore(dateFrom?: string, dateTo?: string): Promise<SalesByStore[]> {
  const params = new URLSearchParams();
  if (dateFrom) {
    params.set('date_from', dateFrom);
  }
  if (dateTo) {
    params.set('date_to', dateTo);
  }
  const query = params.toString();
  return fetchAdminApi<SalesByStore[]>(`dashboard/sales-by-store${query ? `?${query}` : ''}`);
}

export async function getMonthlyTrend(months?: number): Promise<MonthlyTrend[]> {
  const params = new URLSearchParams();
  if (months) {
    params.set('months', String(months));
  }
  const query = params.toString();
  return fetchAdminApi<MonthlyTrend[]>(`dashboard/monthly-trend${query ? `?${query}` : ''}`);
}

export async function getInventoryStatus(threshold?: number): Promise<InventoryStatus> {
  const params = new URLSearchParams();
  if (threshold) {
    params.set('threshold', String(threshold));
  }
  const query = params.toString();
  return fetchAdminApi<InventoryStatus>(`dashboard/inventory-status${query ? `?${query}` : ''}`);
}
