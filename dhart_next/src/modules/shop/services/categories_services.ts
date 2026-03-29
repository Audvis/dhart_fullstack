import { type WooCommerceCategoryFull } from '@/src/types/woocommerce';

export interface GetCategoriesParams {
  search?: string;
  parent?: number;
  orderby?: 'id' | 'name' | 'slug' | 'count';
  order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export const getCategoriesServices = async (
  params: GetCategoriesParams = {},
): Promise<WooCommerceCategoryFull[]> => {
  // Build query string from parameters
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });

  const queryString = queryParams.toString();
  const url = `/api/categories${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener categorias: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data;
};
