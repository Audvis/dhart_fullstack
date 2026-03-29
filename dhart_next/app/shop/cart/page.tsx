'use client';
import { useCartStore } from '@/src/modules/shop/store/cartStore';
import Image from 'next/image';
import Link from 'next/link';

export default function Carrito() {
  const { items, updateQuantity, removeItem } = useCartStore();

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      {/* Header global en layout */}
      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <div className="flex flex-wrap gap-2 py-4 mb-6">
          <Link
            className="text-gray-600 dark:text-gray-400 hover:text-primary text-sm font-medium"
            href="/"
          >
            Home
          </Link>
          <span className="text-gray-600 dark:text-gray-400 text-sm">/</span>
          <span className="text-gray-900 dark:text-gray-100 text-sm font-medium">
            Carrito de Compras
          </span>
        </div>

        <h1 className="text-4xl font-black mb-8">Carrito de Compras</h1>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-gray-400 text-8xl mb-4">
              shopping_cart
            </span>
            <h2 className="text-2xl font-bold mb-4">Tu carrito está vacío</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Agrega algunos productos para comenzar
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-lg h-12 px-8 bg-primary text-black text-base font-bold transition-transform hover:scale-[1.02]"
            >
              Ir a la tienda
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 bg-white dark:bg-background-dark border border-gray-200 dark:border-gray-800 rounded-xl"
                >
                  {/* Product Image */}
                  <Link href={`/product/${item.id}`} className="flex-shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      width={96}
                      height={96}
                      unoptimized
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.id}`}
                      className="hover:text-primary transition-colors"
                    >
                      <h3 className="text-lg font-bold mb-1">{item.name}</h3>
                    </Link>
                    {item.size && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        Talla: {item.size}
                      </p>
                    )}
                    <p className="text-lg font-bold text-primary">${item.price.toFixed(2)}</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <span className="material-symbols-outlined">delete</span>
                    </button>

                    <div className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        +
                      </button>
                    </div>

                    <p className="text-lg font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}

              {/* Continue Shopping */}
              <div className="pt-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-primary hover:underline font-semibold"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                  Continuar comprando
                </Link>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-background-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 sticky top-24">
                <h2 className="text-2xl font-bold mb-6">Resumen del Pedido</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-base">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                    <span className="font-semibold">${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-base">
                    <span className="text-gray-600 dark:text-gray-400">Envío</span>
                    <span className="font-semibold">
                      {shipping === 0 ? (
                        <span className="text-primary">¡Gratis!</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>

                  {shipping > 0 && (
                    <div className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                      Agrega ${(50 - subtotal).toFixed(2)} más para envío gratis
                    </div>
                  )}

                  <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
                    <div className="flex justify-between text-xl font-bold">
                      <span>Total</span>
                      <span className="text-primary">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/shop/checkout"
                  className="w-full flex items-center justify-center gap-2 rounded-lg h-14 px-6 bg-primary text-black text-lg font-bold transition-transform hover:scale-[1.02] mb-4"
                >
                  <span className="material-symbols-outlined">shopping_bag</span>
                  Proceder al Pago
                </Link>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <span className="material-symbols-outlined text-primary">verified</span>
                    <span>Compra 100% segura</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <span className="material-symbols-outlined text-primary">local_shipping</span>
                    <span>Envío gratis en compras +$50</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <span className="material-symbols-outlined text-primary">autorenew</span>
                    <span>Devoluciones en 30 días</span>
                  </div>
                </div>

                {/* Payment Methods */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Aceptamos:</p>
                  <div className="flex gap-2">
                    <div className="w-12 h-8 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center text-xs font-bold">
                      VISA
                    </div>
                    <div className="w-12 h-8 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center text-xs font-bold">
                      MC
                    </div>
                    <div className="w-12 h-8 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center text-xs font-bold">
                      AMEX
                    </div>
                    <div className="w-12 h-8 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center text-xs font-bold">
                      PP
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
