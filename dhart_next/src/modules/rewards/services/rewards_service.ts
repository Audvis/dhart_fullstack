import {
  type CreditPackage,
  type CreditPurchase,
  type RedemptionProduct,
  type PointRedemption,
} from '../types/rewards';
import { fetchUserApi } from '@/src/modules/economy/services/user_api';

export async function getCreditPackages(): Promise<CreditPackage[]> {
  return fetchUserApi<CreditPackage[]>('credits/packages');
}

export async function purchaseCredits(
  packageId: string,
): Promise<{ purchase: CreditPurchase; checkout_url: string }> {
  return fetchUserApi('credits/purchase', {
    method: 'POST',
    body: JSON.stringify({ package_id: packageId }),
  });
}

export async function getPurchaseHistory(): Promise<CreditPurchase[]> {
  return fetchUserApi<CreditPurchase[]>('credits/history');
}

export async function getRewardsCatalog(params?: {
  page?: number;
  per_page?: number;
}): Promise<RedemptionProduct[]> {
  const searchParams = new URLSearchParams();
  if (params?.page) {
    searchParams.set('page', String(params.page));
  }
  if (params?.per_page) {
    searchParams.set('per_page', String(params.per_page));
  }
  const query = searchParams.toString();
  return fetchUserApi<RedemptionProduct[]>(`redemptions/catalog${query ? `?${query}` : ''}`);
}

export async function redeemPoints(data: {
  redemption_type: 'product' | 'discount_code';
  points_cost: number;
  woo_product_id?: number;
  product_name?: string;
  discount_amount?: number;
}): Promise<{
  redemption: PointRedemption;
  wallet: { points_balance: number; credits_balance: number };
}> {
  return fetchUserApi('redemptions/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getRedemptionHistory(): Promise<PointRedemption[]> {
  return fetchUserApi<PointRedemption[]>('redemptions/');
}
