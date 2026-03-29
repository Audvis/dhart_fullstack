'use client';

import { useWallet, usePointsHistory } from '../hooks/useEconomy';
import { type PointTransaction } from '../types/economy';

const TRANSACTION_LABELS: Record<string, string> = {
  game_reward: 'Recompensa de juego',
  redemption: 'Canje',
  admin_adjustment: 'Ajuste administrativo',
};

const TRANSACTION_ICONS: Record<string, string> = {
  game_reward: '+',
  redemption: '-',
  admin_adjustment: '~',
};

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PointsSummary() {
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: history, isLoading: historyLoading } = usePointsHistory({ per_page: 20 });

  if (walletLoading) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/3 mb-6" />
        <div className="h-16 bg-gray-200 dark:bg-gray-800 rounded mb-6" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-gray-800 rounded" />
          ))}
        </div>
      </div>
    );
  }

  const transactions: PointTransaction[] = history?.transactions || [];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Mis Puntos</h2>

      {/* Balance */}
      <div className="flex items-center gap-4 p-5 rounded-xl bg-primary/10 border border-primary/20 mb-8">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/20">
          <svg
            className="w-6 h-6 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Balance actual</p>
          <p className="text-3xl font-black text-primary">
            {wallet?.points_balance ?? 0}
            <span className="text-base font-medium text-gray-500 dark:text-gray-400 ml-2">
              puntos
            </span>
          </p>
        </div>
      </div>

      {/* Historial */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Historial</h3>

      {historyLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-14 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm py-8 text-center">
          Aun no tienes movimientos de puntos. Juega para ganar tus primeros puntos.
        </p>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold shrink-0 ${
                    tx.amount > 0
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                      : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                  }`}
                >
                  {TRANSACTION_ICONS[tx.transaction_type] || (tx.amount > 0 ? '+' : '-')}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {tx.description ||
                      TRANSACTION_LABELS[tx.transaction_type] ||
                      tx.transaction_type}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(tx.created_at)}
                  </p>
                </div>
              </div>
              <span
                className={`text-sm font-bold shrink-0 ml-3 ${
                  tx.amount > 0
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {tx.amount > 0 ? '+' : ''}
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
