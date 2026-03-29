export {
  useCreditPackages,
  usePurchaseCredits,
  useRewardsCatalog,
  useRedeemPoints,
  useRedemptionHistory,
} from './hooks/useRewards';
export { default as RewardsScreen } from './screens/RewardsScreen';
export { default as WalletScreen } from './screens/WalletScreen';
export type {
  CreditPackage,
  CreditPurchase,
  RedemptionProduct,
  PointRedemption,
} from './types/rewards';
