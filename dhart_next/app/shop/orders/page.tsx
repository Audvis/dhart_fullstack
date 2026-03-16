import type { Metadata } from 'next';
import OrderHistoryScreen from '@/src/modules/shop/screens/OrderHistoryScreen';

export const metadata: Metadata = {
  title: 'Mis Pedidos | DHart 11:11',
  description: 'Historial de pedidos en DHart 11:11',
};

export default function OrdersPage() {
  return <OrderHistoryScreen />;
}
