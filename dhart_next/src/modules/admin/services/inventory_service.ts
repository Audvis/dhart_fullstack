import { type StoreInventory, type Shipment, type StoreStock } from '../types/admin';
import { fetchAdminApi } from './admin_api';

export async function getShipments(storeId?: number): Promise<Shipment[]> {
  const params = new URLSearchParams();
  if (storeId) {
    params.set('store_id', String(storeId));
  }
  const query = params.toString();
  return fetchAdminApi<Shipment[]>(`inventory/shipments${query ? `?${query}` : ''}`);
}

export async function getShipment(id: number): Promise<Shipment> {
  return fetchAdminApi<Shipment>(`inventory/shipments/${id}`);
}

export interface BatchShipmentItem {
  woo_product_id?: number;
  product_name: string;
  product_sku?: string;
  product_price: number;
  quantity_sent: number;
}

export interface BatchShipmentPayload {
  store_id: number;
  shipment_date: string;
  notes?: string;
  items: BatchShipmentItem[];
}

export async function createShipment(data: BatchShipmentPayload): Promise<Shipment> {
  return fetchAdminApi<Shipment>('inventory/shipments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteShipment(id: number): Promise<void> {
  await fetchAdminApi(`inventory/shipments/${id}`, { method: 'DELETE' });
}

export async function getStockByStore(storeId?: number): Promise<StoreStock[]> {
  const params = new URLSearchParams();
  if (storeId) {
    params.set('store_id', String(storeId));
  }
  const query = params.toString();
  return fetchAdminApi<StoreStock[]>(`inventory/stock-by-store${query ? `?${query}` : ''}`);
}

export async function getInventory(
  storeId?: number,
  hasStock?: boolean,
): Promise<StoreInventory[]> {
  const params = new URLSearchParams();
  if (storeId) {
    params.set('store_id', String(storeId));
  }
  if (hasStock !== undefined) {
    params.set('has_stock', String(hasStock));
  }
  const query = params.toString();
  return fetchAdminApi<StoreInventory[]>(`inventory${query ? `?${query}` : ''}`);
}

export async function getInventoryItem(id: number): Promise<StoreInventory> {
  return fetchAdminApi<StoreInventory>(`inventory/${id}`);
}

export async function createInventoryItem(data: Partial<StoreInventory>): Promise<StoreInventory> {
  return fetchAdminApi<StoreInventory>('inventory', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateInventoryItem(
  id: number,
  data: Partial<StoreInventory>,
): Promise<StoreInventory> {
  return fetchAdminApi<StoreInventory>(`inventory/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteInventoryItem(id: number): Promise<void> {
  await fetchAdminApi(`inventory/${id}`, { method: 'DELETE' });
}
