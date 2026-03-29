'use client';
import Image from 'next/image';
import Link from 'next/link';
import { type WooCommerceOrder } from '@/src/types/woocommerce';
import { Card } from '@/src/shared/ui/atoms';
import OrderStatusBadge from './OrderStatusBadge';

interface OrderHistoryCardProps {
  order: WooCommerceOrder;
}

export default function OrderHistoryCard({ order }: OrderHistoryCardProps) {
  const date = new Date(order.date_created).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Card hover>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div>
          <p className="text-lg font-bold">Pedido #{order.number}</p>
          <p className="text-sm text-gray-500">{date}</p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <p className="text-lg font-bold text-primary">${parseFloat(order.total).toFixed(2)}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {order.line_items.slice(0, 4).map((item, index) => {
          const itemName = item.name || `Producto ${item.product_id}`;

          return (
            <div
              key={item.id ?? `${item.product_id}-${index}`}
              className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 py-1.5"
            >
              {item.image?.src && (
                <Image
                  src={item.image.src}
                  alt={itemName}
                  width={32}
                  height={32}
                  unoptimized
                  className="w-8 h-8 object-cover rounded"
                />
              )}
              <span className="text-sm truncate max-w-[120px]">{itemName}</span>
              <span className="text-xs text-gray-500">x{item.quantity}</span>
            </div>
          );
        })}
        {order.line_items.length > 4 && (
          <span className="flex items-center text-sm text-gray-500 px-3">
            +{order.line_items.length - 4} más
          </span>
        )}
      </div>

      <Link
        href={`/shop/order-confirmation/${order.id}`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
      >
        Ver detalles
        <span className="material-symbols-outlined text-sm">arrow_forward</span>
      </Link>
    </Card>
  );
}
