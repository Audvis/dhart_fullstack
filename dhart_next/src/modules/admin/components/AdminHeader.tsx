'use client';

import { useAuthStore } from '@/src/modules/auth/store/authStore';
import { useAdminStore } from '../store/adminStore';

export default function AdminHeader() {
  const { user, logout } = useAuthStore();
  const { dateRange, setDateRange } = useAdminStore();

  return (
    <header className="h-16 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500 dark:text-gray-400">Desde:</label>
          <input
            type="date"
            value={dateRange.from}
            onChange={(e) => setDateRange(e.target.value, dateRange.to)}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-500 dark:text-gray-400">Hasta:</label>
          <input
            type="date"
            value={dateRange.to}
            onChange={(e) => setDateRange(dateRange.from, e.target.value)}
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {user?.displayName || user?.username}
        </span>
        <button
          onClick={logout}
          className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Salir
        </button>
      </div>
    </header>
  );
}
