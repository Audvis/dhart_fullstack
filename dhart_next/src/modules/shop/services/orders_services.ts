import { type WooCommerceOrder, type WooCommerceCreateOrderPayload } from '@/src/types/woocommerce';

export const createOrderService = async (
  payload: WooCommerceCreateOrderPayload,
): Promise<WooCommerceOrder> => {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Error desconocido' }));
    throw new Error(error.error || `Error al crear orden: ${response.status}`);
  }

  return response.json();
};

export const getOrderByIdService = async (orderId: number): Promise<WooCommerceOrder> => {
  const response = await fetch(`/api/orders/${orderId}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener orden: ${response.status}`);
  }

  return response.json();
};

export const getOrdersService = async (
  customerId: number,
  page: number = 1,
  perPage: number = 10,
): Promise<WooCommerceOrder[]> => {
  const params = new URLSearchParams({
    customer: String(customerId),
    page: String(page),
    per_page: String(perPage),
  });

  const response = await fetch(`/api/orders?${params.toString()}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener pedidos: ${response.status}`);
  }

  return response.json();
};
