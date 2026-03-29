'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { type WooCommerceOrder } from '@/src/types/woocommerce';
import { buttonVariants, Card, Spinner } from '@/src/shared/ui/atoms';
import { EmptyState } from '@/src/shared/ui/molecules';
import { getOrderByIdService } from '../services/orders_services';
import OrderStatusBadge from '../components/Orders/OrderStatusBadge';
import { PAYMENT_METHODS } from '../types/checkout';

interface OrderConfirmationScreenProps {
  orderId: number;
}

export default function OrderConfirmationScreen({ orderId }: OrderConfirmationScreenProps) {
  const [order, setOrder] = useState<WooCommerceOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOrderByIdService(orderId)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-16 text-center">
        <Spinner label="Cargando detalles del pedido..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4">
        <EmptyState
          icon="error"
          title="No se pudo cargar el pedido"
          description={error || 'Pedido no encontrado'}
          iconColor="text-red-500"
          action={{ label: 'Volver a la tienda', href: '/shop' }}
        />
      </div>
    );
  }

  const paymentInfo = PAYMENT_METHODS[order.payment_method as keyof typeof PAYMENT_METHODS];

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Success header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-4xl">
            check_circle
          </span>
        </div>
        <h1 className="text-3xl font-black mb-2">Pedido Confirmado</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Gracias por tu compra. Tu pedido ha sido recibido.
        </p>
      </div>

      {/* Order info */}
      <Card className="mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-500 mb-1">Pedido</p>
            <p className="font-bold">#{order.number}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">Fecha</p>
            <p className="font-bold">{new Date(order.date_created).toLocaleDateString('es-MX')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">Total</p>
            <p className="font-bold text-primary">${parseFloat(order.total).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">Estado</p>
            <OrderStatusBadge status={order.status} />
          </div>
        </div>
      </Card>

      {/* Items */}
      <Card className="mb-6">
        <h2 className="text-lg font-bold mb-4">Productos</h2>
        <div className="space-y-3">
          {order.line_items.map((item) => (
            <div key={item.id} className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                {item.image?.src && (
                  <Image
                    src={item.image.src}
                    alt={item.name ?? ''}
                    width={48}
                    height={48}
                    unoptimized
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                )}
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">Cantidad: {item.quantity}</p>
                </div>
              </div>
              <p className="font-semibold">${parseFloat(item.total || '0').toFixed(2)}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-800 mt-4 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Envío</span>
            <span>${parseFloat(order.shipping_total).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-primary">${parseFloat(order.total).toFixed(2)}</span>
          </div>
        </div>
      </Card>

      {/* Addresses + Payment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <Card>
          <h3 className="font-bold mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">local_shipping</span>
            Dirección de Envío
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            {order.shipping.first_name} {order.shipping.last_name}
            <br />
            {order.shipping.address_1}
            <br />
            {order.shipping.address_2 && (
              <>
                {order.shipping.address_2}
                <br />
              </>
            )}
            {order.shipping.city}, {order.shipping.state} {order.shipping.postcode}
            <br />
            {order.shipping.country}
          </p>
        </Card>
        <Card>
          <h3 className="font-bold mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">credit_card</span>
            Método de Pago
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {paymentInfo?.title || order.payment_method_title}
          </p>
          {order.payment_method === 'bacs' && (
            <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
              Recibirás los datos bancarios por email para realizar la transferencia.
            </p>
          )}
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/shop" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
          <span className="material-symbols-outlined">storefront</span>
          Seguir Comprando
        </Link>
        <Link href="/shop/orders" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <span className="material-symbols-outlined">receipt_long</span>
          Mis Pedidos
        </Link>
      </div>
    </div>
  );
}
