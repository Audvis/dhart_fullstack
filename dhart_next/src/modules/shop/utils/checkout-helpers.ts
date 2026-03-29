import { type CheckoutFormData } from '../types/checkout';
import { PAYMENT_METHODS } from '../types/checkout';
import { type WooCommerceCreateOrderPayload } from '@/src/types/woocommerce';
import { type CartItem } from '../store/cartStore';

export function buildOrderPayload(
  formData: CheckoutFormData,
  cartItems: CartItem[],
  customerId?: number,
): WooCommerceCreateOrderPayload {
  const billing = formData.sameAsShipping ? formData.shipping : formData.billing;
  const shippingTotal =
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0) > 50 ? '0.00' : '5.99';

  return {
    payment_method: formData.paymentMethod,
    payment_method_title: PAYMENT_METHODS[formData.paymentMethod].title,
    set_paid: false,
    customer_id: customerId || 0,
    billing: {
      first_name: billing.firstName.trim(),
      last_name: billing.lastName.trim(),
      company: billing.company.trim() || undefined,
      address_1: billing.address1.trim(),
      address_2: billing.address2.trim() || undefined,
      city: billing.city.trim(),
      state: billing.state.trim(),
      postcode: billing.postcode.trim(),
      country: billing.country,
      email: formData.shipping.email.trim(),
      phone: formData.shipping.phone.trim(),
    },
    shipping: {
      first_name: formData.shipping.firstName.trim(),
      last_name: formData.shipping.lastName.trim(),
      company: formData.shipping.company.trim() || undefined,
      address_1: formData.shipping.address1.trim(),
      address_2: formData.shipping.address2.trim() || undefined,
      city: formData.shipping.city.trim(),
      state: formData.shipping.state.trim(),
      postcode: formData.shipping.postcode.trim(),
      country: formData.shipping.country,
    },
    line_items: cartItems.map((item) => ({
      product_id: parseInt(item.id, 10),
      quantity: item.quantity,
    })),
    shipping_lines: [
      {
        method_id: 'flat_rate',
        method_title: shippingTotal === '0.00' ? 'Envío Gratis' : 'Envío Estándar',
        total: shippingTotal,
      },
    ],
    customer_note: formData.customerNote.trim() || undefined,
  };
}
