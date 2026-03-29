'use client';

import Image from 'next/image';
import { toast } from 'sonner';
import { useRewardsCatalog, useRedeemPoints } from '../hooks/useRewards';
import { useWallet } from '@/src/modules/economy/hooks/useEconomy';
import { useEconomyStore } from '@/src/modules/economy/store/economyStore';

export default function RewardsScreen() {
  const { data: catalog, isLoading } = useRewardsCatalog();
  const { data: wallet } = useWallet();
  const redeemPoints = useRedeemPoints();
  const { refreshWallet } = useEconomyStore();

  const handleRedeem = async (product: {
    woo_product_id: number;
    name: string;
    points_cost: number;
  }) => {
    try {
      await redeemPoints.mutateAsync({
        redemption_type: 'product',
        points_cost: product.points_cost,
        woo_product_id: product.woo_product_id,
        product_name: product.name,
      });
      refreshWallet();
      toast.success(`Producto "${product.name}" canjeado exitosamente`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al canjear';
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Canjear Puntos</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Usa tus puntos para obtener productos exclusivos y descuentos.
        </p>
        {wallet && (
          <p className="mt-2 text-sm text-primary font-medium">
            Tu balance: {wallet.points_balance} puntos
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {catalog?.map((product) => (
          <div
            key={product.woo_product_id}
            className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden"
          >
            {product.image && (
              <div className="aspect-square bg-gray-100 dark:bg-gray-800">
                <Image
                  src={product.image}
                  alt={product.name}
                  width={600}
                  height={600}
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-4">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">{product.name}</h3>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-primary font-bold">{product.points_cost} pts</span>
                <button
                  onClick={() => handleRedeem(product)}
                  disabled={
                    redeemPoints.isPending || (wallet?.points_balance ?? 0) < product.points_cost
                  }
                  className="px-4 py-1.5 rounded-lg bg-primary text-black text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  Canjear
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {catalog?.length === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No hay productos disponibles para canje por el momento.
        </div>
      )}
    </div>
  );
}
