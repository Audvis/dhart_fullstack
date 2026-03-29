import {
  type UserWallet,
  type PointTransaction,
  type CreditTransaction,
  type PaginatedResponse,
} from '../types/economy';
import { fetchUserApi } from './user_api';

export async function getWallet(): Promise<UserWallet> {
  return fetchUserApi<UserWallet>('economy/wallet');
}

export async function getPointsHistory(params?: {
  page?: number;
  per_page?: number;
  transaction_type?: string;
}): Promise<PaginatedResponse<PointTransaction>> {
  const searchParams = new URLSearchParams();
  if (params?.page) {
    searchParams.set('page', String(params.page));
  }
  if (params?.per_page) {
    searchParams.set('per_page', String(params.per_page));
  }
  if (params?.transaction_type) {
    searchParams.set('transaction_type', params.transaction_type);
  }
  const query = searchParams.toString();
  return fetchUserApi<PaginatedResponse<PointTransaction>>(
    `economy/points/history${query ? `?${query}` : ''}`,
  );
}

export async function getCreditsHistory(params?: {
  page?: number;
  per_page?: number;
  transaction_type?: string;
}): Promise<PaginatedResponse<CreditTransaction>> {
  const searchParams = new URLSearchParams();
  if (params?.page) {
    searchParams.set('page', String(params.page));
  }
  if (params?.per_page) {
    searchParams.set('per_page', String(params.per_page));
  }
  if (params?.transaction_type) {
    searchParams.set('transaction_type', params.transaction_type);
  }
  const query = searchParams.toString();
  return fetchUserApi<PaginatedResponse<CreditTransaction>>(
    `economy/credits/history${query ? `?${query}` : ''}`,
  );
}
