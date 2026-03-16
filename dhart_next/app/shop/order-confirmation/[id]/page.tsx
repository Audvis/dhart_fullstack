import type { Metadata } from 'next';
import OrderConfirmationScreen from '@/src/modules/shop/screens/OrderConfirmationScreen';

export const metadata: Metadata = {
  title: 'Confirmación de Pedido | DHart 11:11',
  description: 'Tu pedido ha sido confirmado exitosamente',
};

export default function OrderConfirmationPage({
  params,
}: {
  params: { id: string };
}) {
  const orderId = parseInt(params.id, 10);

  if (isNaN(orderId) || orderId <= 0) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Pedido no válido</h2>
        <p className="text-gray-600 dark:text-gray-400">El ID del pedido no es válido.</p>
      </div>
    );
  }

  return <OrderConfirmationScreen orderId={orderId} />;
}
