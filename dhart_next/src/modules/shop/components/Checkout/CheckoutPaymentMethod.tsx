"use client";
import { PAYMENT_METHODS } from '../../types/checkout';

interface CheckoutPaymentMethodProps {
  selected: 'bacs' | 'cod';
  onChange: (method: 'bacs' | 'cod') => void;
  error?: string;
}

export default function CheckoutPaymentMethod({
  selected,
  onChange,
  error,
}: CheckoutPaymentMethodProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined">credit_card</span>
        Método de Pago
      </h2>

      <div className="space-y-3">
        {Object.values(PAYMENT_METHODS).map((method) => (
          <label
            key={method.id}
            className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-colors
              ${selected === method.id
                ? 'border-primary bg-primary/5'
                : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
              }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={method.id}
              checked={selected === method.id}
              onChange={() => onChange(method.id)}
              className="mt-1 accent-primary"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">{method.icon}</span>
                <span className="font-semibold">{method.title}</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {method.description}
              </p>
            </div>
          </label>
        ))}
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
