'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  useWallet,
  usePointsHistory,
  useCreditsHistory,
} from '@/src/modules/economy/hooks/useEconomy';
import { useCreditPackages, usePurchaseCredits } from '../hooks/useRewards';

export default function WalletScreen() {
  const { data: wallet, isLoading } = useWallet();
  const { data: pointsHistory } = usePointsHistory({ per_page: 10 });
  const { data: creditsHistory } = useCreditsHistory({ per_page: 10 });
  const { data: packages } = useCreditPackages();
  const purchaseCredits = usePurchaseCredits();
  const [showPackages, setShowPackages] = useState(false);

  const handlePurchase = async (packageId: string) => {
    try {
      const result = await purchaseCredits.mutateAsync(packageId);
      if (result.checkout_url) {
        window.location.assign(result.checkout_url);
      } else {
        toast.success('Orden creada. Completa el pago para recibir tus creditos.');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al comprar';
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
          <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Mi Billetera</h1>

      {/* Balances */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">Puntos</p>
          <p className="text-3xl font-bold text-primary mt-1">{wallet?.points_balance ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">Creditos AI</p>
          <p className="text-3xl font-bold text-purple-500 mt-1">{wallet?.credits_balance ?? 0}</p>
          <button
            onClick={() => setShowPackages(!showPackages)}
            className="mt-2 text-xs text-purple-500 hover:underline"
          >
            {showPackages ? 'Ocultar paquetes' : 'Comprar creditos'}
          </button>
        </div>
      </div>

      {/* Paquetes de creditos */}
      {showPackages && packages && (
        <div className="mb-8 rounded-2xl border border-purple-500/30 bg-purple-500/5 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Paquetes de Creditos
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {packages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => handlePurchase(pkg.id)}
                disabled={purchaseCredits.isPending}
                className="rounded-xl border border-purple-500/30 bg-white dark:bg-gray-900 p-4 text-center hover:border-purple-500 transition-colors disabled:opacity-50"
              >
                <p className="text-2xl font-bold text-purple-500">{pkg.credits}</p>
                <p className="text-xs text-gray-500">creditos</p>
                <p className="mt-2 text-sm font-bold text-gray-900 dark:text-white">
                  ${pkg.price} {pkg.currency}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lecturas gratis */}
      {wallet && (
        <div className="mb-8 rounded-2xl border border-green-500/30 bg-green-500/5 p-4 flex items-center justify-between">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Lecturas gratis restantes
          </span>
          <span className="text-lg font-bold text-green-500">
            {wallet.free_readings_remaining} / {wallet.free_readings_limit}
          </span>
        </div>
      )}

      {/* Historial de puntos */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Historial de Puntos
        </h2>
        {pointsHistory?.transactions.length === 0 && (
          <p className="text-sm text-gray-500">Sin transacciones aun</p>
        )}
        <div className="space-y-2">
          {pointsHistory?.transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800"
            >
              <div>
                <p className="text-sm text-gray-900 dark:text-white">{tx.description}</p>
                <p className="text-xs text-gray-400">
                  {new Date(tx.created_at).toLocaleDateString('es', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>
              <span
                className={`text-sm font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}
              >
                {tx.amount > 0 ? '+' : ''}
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Historial de creditos */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Historial de Creditos
        </h2>
        {creditsHistory?.transactions.length === 0 && (
          <p className="text-sm text-gray-500">Sin transacciones aun</p>
        )}
        <div className="space-y-2">
          {creditsHistory?.transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800"
            >
              <div>
                <p className="text-sm text-gray-900 dark:text-white">{tx.description}</p>
                <p className="text-xs text-gray-400">
                  {new Date(tx.created_at).toLocaleDateString('es', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </div>
              <span
                className={`text-sm font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}
              >
                {tx.amount > 0 ? '+' : ''}
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
