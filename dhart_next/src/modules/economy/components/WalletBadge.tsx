'use client';

import { useWallet } from '../hooks/useEconomy';
import { useAuthStore } from '@/src/modules/auth/store/authStore';

export default function WalletBadge() {
  const { isAuthenticated } = useAuthStore();
  const { data: wallet } = useWallet();

  if (!isAuthenticated || !wallet) {
    return null;
  }

  return (
    <div className="flex items-center gap-3 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-sm">
      <span className="flex items-center gap-1" title="Puntos">
        <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 8a1 1 0 012 0v4a1 1 0 01-2 0V8zm1-3a1 1 0 100 2 1 1 0 000-2z" />
        </svg>
        <span className="font-medium text-gray-900 dark:text-white">{wallet.points_balance}</span>
      </span>
      <span className="w-px h-4 bg-gray-300 dark:bg-gray-600" />
      <span className="flex items-center gap-1" title="Creditos AI">
        <svg className="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
          <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
        </svg>
        <span className="font-medium text-gray-900 dark:text-white">{wallet.credits_balance}</span>
      </span>
    </div>
  );
}
