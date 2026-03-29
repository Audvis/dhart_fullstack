import { type Expense } from '../types/admin';
import { fetchAdminApi } from './admin_api';

export async function getExpenses(params?: {
  category?: string;
  date_from?: string;
  date_to?: string;
  store_id?: number;
}): Promise<Expense[]> {
  const searchParams = new URLSearchParams();
  if (params?.category) {
    searchParams.set('category', params.category);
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
  return fetchAdminApi<Expense[]>(`expenses${query ? `?${query}` : ''}`);
}

export async function getExpense(id: number): Promise<Expense> {
  return fetchAdminApi<Expense>(`expenses/${id}`);
}

export async function createExpense(data: Partial<Expense>): Promise<Expense> {
  return fetchAdminApi<Expense>('expenses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateExpense(id: number, data: Partial<Expense>): Promise<Expense> {
  return fetchAdminApi<Expense>(`expenses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteExpense(id: number): Promise<void> {
  await fetchAdminApi(`expenses/${id}`, { method: 'DELETE' });
}
