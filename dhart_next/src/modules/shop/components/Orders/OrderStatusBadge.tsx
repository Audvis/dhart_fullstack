'use client';
import { type WooCommerceOrderStatus } from '@/src/types/woocommerce';

const STATUS_CONFIG: Record<WooCommerceOrderStatus, { label: string; color: string }> = {
  pending: {
    label: 'Pendiente',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  processing: {
    label: 'Procesando',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  },
  'on-hold': {
    label: 'En espera',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  },
  completed: {
    label: 'Completado',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  },
  cancelled: {
    label: 'Cancelado',
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  },
  refunded: {
    label: 'Reembolsado',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  },
  failed: {
    label: 'Fallido',
    color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
  trash: {
    label: 'Eliminado',
    color: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-500',
  },
};

interface OrderStatusBadgeProps {
  status: WooCommerceOrderStatus;
}

export default function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.color}`}
    >
      {config.label}
    </span>
  );
}
