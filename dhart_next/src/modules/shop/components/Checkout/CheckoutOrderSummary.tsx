'use client';
import Image from 'next/image';
import { Button, Card } from '@/src/shared/ui/atoms';
import { type CartItem } from '../../store/cartStore';

interface CheckoutOrderSummaryProps {
  items: CartItem[];
  isSubmitting: boolean;
  onSubmit: () => void;
}

export default function CheckoutOrderSummary({
  items,
  isSubmitting,
  onSubmit,
}: CheckoutOrderSummaryProps) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  return (
    <Card className="sticky top-24">
      <h2 className="text-xl font-bold mb-4">Resumen del Pedido</h2>

      {/* Items */}
      <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
        {items.map((item) => (
          <div key={item.id} className="flex gap-3">
            <Image
              src={item.imageUrl}
              alt={item.name}
              width={48}
              height={48}
              unoptimized
              className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{item.name}</p>
              <p className="text-xs text-gray-500">
                {item.quantity} x ${item.price.toFixed(2)}
              </p>
            </div>
            <p className="text-sm font-semibold flex-shrink-0">
              ${(item.price * item.quantity).toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
          <span className="font-medium">${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Envío</span>
          <span className="font-medium">
            {shipping === 0 ? (
              <span className="text-primary">Gratis</span>
            ) : (
              `$${shipping.toFixed(2)}`
            )}
          </span>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-800 pt-2">
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-primary">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Submit */}
      <Button onClick={onSubmit} disabled={isSubmitting} fullWidth className="mt-6">
        {isSubmitting ? (
          <>
            <span className="material-symbols-outlined animate-spin">progress_activity</span>
            Procesando...
          </>
        ) : (
          <>
            <span className="material-symbols-outlined">lock</span>
            Confirmar Pedido
          </>
        )}
      </Button>

      <p className="text-xs text-gray-500 text-center mt-3">
        Al confirmar, aceptas nuestros términos y condiciones
      </p>
    </Card>
  );
}
