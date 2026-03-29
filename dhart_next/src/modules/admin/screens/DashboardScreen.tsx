'use client';

import { useAdminStore } from '../store/adminStore';
import {
  useDashboardSummary,
  useSalesByStore,
  useMonthlyTrend,
  useInventoryStatus,
} from '../hooks/useDashboard';
import Card from '@/src/shared/ui/atoms/Card';

function StatCard({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <Card>
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
      {subtitle && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>}
    </Card>
  );
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardScreen() {
  const { dateRange } = useAdminStore();
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary(
    dateRange.from,
    dateRange.to,
  );
  const { data: salesByStore, isLoading: loadingSalesByStore } = useSalesByStore(
    dateRange.from,
    dateRange.to,
  );
  const { data: monthlyTrend } = useMonthlyTrend(6);
  const { data: inventoryStatus } = useInventoryStatus(5);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Ventas en Tienda"
          value={loadingSummary ? '...' : formatCurrency(summary?.total_store_sales ?? 0)}
          subtitle={`${summary?.sale_count ?? 0} ventas`}
        />
        <StatCard
          title="Ingresos Extra"
          value={loadingSummary ? '...' : formatCurrency(summary?.total_income ?? 0)}
        />
        <StatCard
          title="Gastos"
          value={loadingSummary ? '...' : formatCurrency(summary?.total_expenses ?? 0)}
        />
        <StatCard
          title="Ganancia Neta"
          value={loadingSummary ? '...' : formatCurrency(summary?.net_profit ?? 0)}
          subtitle={summary && summary.net_profit >= 0 ? 'Positivo' : 'Negativo'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales by Store */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Ventas por Tienda
          </h2>
          {loadingSalesByStore ? (
            <div className="animate-pulse space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-8 bg-gray-100 dark:bg-gray-800 rounded" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {salesByStore?.map((store) => (
                <div key={store.store_id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {store.store_name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {store.sale_count} ventas
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    {formatCurrency(store.total_sales)}
                  </span>
                </div>
              ))}
              {(!salesByStore || salesByStore.length === 0) && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No hay ventas en el periodo
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Monthly Trend */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Tendencia Mensual
          </h2>
          <div className="space-y-3">
            {monthlyTrend?.map((month) => (
              <div key={month.month} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{month.month}</span>
                <div className="flex gap-4">
                  <span className="text-sm text-primary">{formatCurrency(month.sales)}</span>
                  <span className="text-sm text-red-400">{formatCurrency(month.expenses)}</span>
                </div>
              </div>
            ))}
            {(!monthlyTrend || monthlyTrend.length === 0) && (
              <p className="text-sm text-gray-500 dark:text-gray-400">No hay datos</p>
            )}
          </div>
        </Card>
      </div>

      {/* Inventory Alerts */}
      {inventoryStatus && inventoryStatus.low_stock_count > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Alertas de Inventario
            <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full">
              {inventoryStatus.low_stock_count} bajo stock
            </span>
          </h2>
          <div className="space-y-2">
            {inventoryStatus.low_stock_items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.store_name}</p>
                </div>
                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 rounded">
                  {item.quantity_remaining} restantes
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
