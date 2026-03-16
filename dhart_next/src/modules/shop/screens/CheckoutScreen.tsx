"use client";
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { buttonVariants } from '@/src/shared/ui/atoms';
import { Breadcrumbs } from '@/src/shared/ui/molecules';
import { EmptyState } from '@/src/shared/ui/molecules';
import { Card, Spinner } from '@/src/shared/ui/atoms';
import { useCartStore } from '../store/cartStore';
import { useCheckoutStore } from '../store/checkoutStore';
import { useAuthStore } from '@/src/modules/auth/store/authStore';
import { validateCheckoutForm, hasErrors } from '../utils/checkout-validation';
import { buildOrderPayload } from '../utils/checkout-helpers';
import { createOrderService } from '../services/orders_services';
import CheckoutShippingForm from '../components/Checkout/CheckoutShippingForm';
import CheckoutBillingForm from '../components/Checkout/CheckoutBillingForm';
import CheckoutPaymentMethod from '../components/Checkout/CheckoutPaymentMethod';
import CheckoutNotes from '../components/Checkout/CheckoutNotes';
import CheckoutOrderSummary from '../components/Checkout/CheckoutOrderSummary';

export default function CheckoutScreen() {
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const { items, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  const {
    formData,
    errors,
    isSubmitting,
    setShippingField,
    setBillingField,
    setSameAsShipping,
    setPaymentMethod,
    setCustomerNote,
    setErrors,
    setIsSubmitting,
    prefillFromUser,
    resetForm,
  } = useCheckoutStore();

  // Pre-fill from user profile
  useEffect(() => {
    if (isAuthenticated && user) {
      prefillFromUser(
        user.firstName || '',
        user.lastName || '',
        user.email || ''
      );
    }
  }, [isAuthenticated, user, prefillFromUser]);

  // Reset form on unmount
  useEffect(() => {
    return () => resetForm();
  }, [resetForm]);

  const handleSubmit = async () => {
    // Validate
    const validationErrors = validateCheckoutForm(formData);
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      // Scroll to first error
      const firstError = formRef.current?.querySelector('.text-red-500');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildOrderPayload(
        formData,
        items,
        isAuthenticated && user ? user.id : undefined
      );
      const order = await createOrderService(payload);
      clearCart();
      toast.success('Pedido creado exitosamente');
      router.push(`/shop/order-confirmation/${order.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear el pedido';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Empty cart state
  if (items.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <EmptyState
          icon="shopping_cart"
          title="Tu carrito está vacío"
          description="Agrega productos a tu carrito antes de proceder al pago"
          action={{ label: 'Ir a la tienda', href: '/shop' }}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumbs items={[
        { label: 'Home', href: '/' },
        { label: 'Carrito', href: '/shop/cart' },
        { label: 'Checkout' },
      ]} />

      <h1 className="text-4xl font-black mb-8">Checkout</h1>

      {/* Loading overlay */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-white dark:bg-gray-900 rounded-xl p-8">
            <Spinner label="Procesando tu pedido..." />
          </div>
        </div>
      )}

      <div ref={formRef} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Shipping */}
          <Card>
            <CheckoutShippingForm
              shipping={formData.shipping}
              errors={errors.shipping}
              onFieldChange={setShippingField}
            />
          </Card>

          {/* Same as shipping checkbox */}
          <Card>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.sameAsShipping}
                onChange={(e) => setSameAsShipping(e.target.checked)}
                className="w-5 h-5 accent-primary rounded"
              />
              <span className="font-medium">
                La dirección de facturación es la misma que la de envío
              </span>
            </label>

            {/* Billing form */}
            {!formData.sameAsShipping && (
              <div className="mt-6">
                <CheckoutBillingForm
                  billing={formData.billing}
                  errors={errors.billing}
                  onFieldChange={setBillingField}
                />
              </div>
            )}
          </Card>

          {/* Payment method */}
          <Card>
            <CheckoutPaymentMethod
              selected={formData.paymentMethod}
              onChange={setPaymentMethod}
              error={errors.paymentMethod}
            />
          </Card>

          {/* Notes */}
          <Card>
            <CheckoutNotes
              value={formData.customerNote}
              onChange={setCustomerNote}
            />
          </Card>
        </div>

        {/* Order summary sidebar */}
        <div className="lg:col-span-1">
          <CheckoutOrderSummary
            items={items}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
