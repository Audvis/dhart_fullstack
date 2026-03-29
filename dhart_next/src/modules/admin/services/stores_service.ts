import { type Store } from '../types/admin';
import { fetchAdminApi } from './admin_api';

export async function getStores(active?: boolean): Promise<Store[]> {
  const params = new URLSearchParams();
  if (active !== undefined) {
    params.set('active', String(active));
  }
  const query = params.toString();
  return fetchAdminApi<Store[]>(`stores${query ? `?${query}` : ''}`);
}

export async function getStore(id: number): Promise<Store> {
  return fetchAdminApi<Store>(`stores/${id}`);
}

export async function createStore(data: Partial<Store>): Promise<Store> {
  return fetchAdminApi<Store>('stores', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateStore(id: number, data: Partial<Store>): Promise<Store> {
  return fetchAdminApi<Store>(`stores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteStore(id: number): Promise<void> {
  await fetchAdminApi(`stores/${id}`, { method: 'DELETE' });
}
