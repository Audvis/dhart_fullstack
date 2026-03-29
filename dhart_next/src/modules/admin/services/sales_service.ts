import { type StoreSale } from '../types/admin';
import { fetchAdminApi } from './admin_api';

export async function getSales(params?: {
  store_id?: number;
  date_from?: string;
  date_to?: string;
}): Promise<StoreSale[]> {
  const searchParams = new URLSearchParams();
  if (params?.store_id) {
    searchParams.set('store_id', String(params.store_id));
  }
  if (params?.date_from) {
    searchParams.set('date_from', params.date_from);
  }
  if (params?.date_to) {
    searchParams.set('date_to', params.date_to);
  }
  const query = searchParams.toString();
  return fetchAdminApi<StoreSale[]>(`sales${query ? `?${query}` : ''}`);
}

export async function getSale(id: number): Promise<StoreSale> {
  return fetchAdminApi<StoreSale>(`sales/${id}`);
}

export async function createSale(data: Partial<StoreSale>): Promise<StoreSale> {
  return fetchAdminApi<StoreSale>('sales', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateSale(id: number, data: Partial<StoreSale>): Promise<StoreSale> {
  return fetchAdminApi<StoreSale>(`sales/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteSale(id: number): Promise<void> {
  await fetchAdminApi(`sales/${id}`, { method: 'DELETE' });
}
