import { type Income } from '../types/admin';
import { fetchAdminApi } from './admin_api';

export async function getIncomes(params?: {
  source?: string;
  date_from?: string;
  date_to?: string;
  store_id?: number;
}): Promise<Income[]> {
  const searchParams = new URLSearchParams();
  if (params?.source) {
    searchParams.set('source', params.source);
  }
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
  return fetchAdminApi<Income[]>(`income${query ? `?${query}` : ''}`);
}

export async function getIncome(id: number): Promise<Income> {
  return fetchAdminApi<Income>(`income/${id}`);
}

export async function createIncome(data: Partial<Income>): Promise<Income> {
  return fetchAdminApi<Income>('income', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateIncome(id: number, data: Partial<Income>): Promise<Income> {
  return fetchAdminApi<Income>(`income/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteIncome(id: number): Promise<void> {
  await fetchAdminApi(`income/${id}`, { method: 'DELETE' });
}
