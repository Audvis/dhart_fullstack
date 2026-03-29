import { type WooCommerceProduct } from '@/src/types/woocommerce';

export interface GetProductsParams {
  search?: string;
  category?: number;
  min_price?: number;
  max_price?: number;
  orderby?: 'date' | 'id' | 'title' | 'price';
  order?: 'asc' | 'desc';
  on_sale?: boolean;
  featured?: boolean;
  page?: number;
  per_page?: number;
}

export const getProductsServices = async (
  params: GetProductsParams = {},
): Promise<WooCommerceProduct[]> => {
  // Build query string from parameters
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });

  const queryString = queryParams.toString();
  const url = `/api/products${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener productos: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data;
};

export const getRandomProducts = async (): Promise<WooCommerceProduct[]> => {
  const response = await fetch('/api/products/random', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener productos aleatorios: ${response.status}`);
  }

  return response.json();
};

export const getProductByIdService = async (productId: string): Promise<WooCommerceProduct> => {
  const response = await fetch(`/api/products/${productId}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener producto: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data;
};
