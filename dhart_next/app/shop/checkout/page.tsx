import type { Metadata } from 'next';
import CheckoutScreen from '@/src/modules/shop/screens/CheckoutScreen';

export const metadata: Metadata = {
  title: 'Checkout | DHart 11:11',
  description: 'Completa tu compra en DHart 11:11',
};

export default function CheckoutPage() {
  return <CheckoutScreen />;
}
