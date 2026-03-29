import {
  type CheckoutFormData,
  type CheckoutFormErrors,
  type CheckoutAddress,
} from '../types/checkout';
import { validateEmail } from '@/src/lib/security/validation';

function validateAddress(
  address: CheckoutAddress,
  includeContact: boolean,
): Partial<Record<keyof CheckoutAddress, string>> {
  const errors: Partial<Record<keyof CheckoutAddress, string>> = {};

  if (!address.firstName.trim()) {
    errors.firstName = 'El nombre es requerido';
  }
  if (!address.lastName.trim()) {
    errors.lastName = 'El apellido es requerido';
  }
  if (!address.address1.trim()) {
    errors.address1 = 'La dirección es requerida';
  }
  if (!address.city.trim()) {
    errors.city = 'La ciudad es requerida';
  }
  if (!address.state.trim()) {
    errors.state = 'El estado es requerido';
  }
  if (!address.postcode.trim()) {
    errors.postcode = 'El código postal es requerido';
  }
  if (!address.country.trim()) {
    errors.country = 'El país es requerido';
  }

  if (address.postcode.trim() && !/^\d{5}$/.test(address.postcode.trim())) {
    errors.postcode = 'El código postal debe tener 5 dígitos';
  }

  if (includeContact) {
    if (!address.email.trim()) {
      errors.email = 'El email es requerido';
    } else if (!validateEmail(address.email.trim())) {
      errors.email = 'El email no es válido';
    }

    if (!address.phone.trim()) {
      errors.phone = 'El teléfono es requerido';
    } else if (!/^\+?[\d\s()-]{7,15}$/.test(address.phone.trim())) {
      errors.phone = 'El teléfono no es válido';
    }
  }

  return errors;
}

export function validateCheckoutForm(formData: CheckoutFormData): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  // Validate shipping address (includes contact info)
  const shippingErrors = validateAddress(formData.shipping, true);
  if (Object.keys(shippingErrors).length > 0) {
    errors.shipping = shippingErrors;
  }

  // Validate billing address if different from shipping
  if (!formData.sameAsShipping) {
    const billingErrors = validateAddress(formData.billing, false);
    if (Object.keys(billingErrors).length > 0) {
      errors.billing = billingErrors;
    }
  }

  if (!formData.paymentMethod) {
    errors.paymentMethod = 'Selecciona un método de pago';
  }

  return errors;
}

export function hasErrors(errors: CheckoutFormErrors): boolean {
  return (
    (errors.shipping !== undefined && Object.keys(errors.shipping).length > 0) ||
    (errors.billing !== undefined && Object.keys(errors.billing).length > 0) ||
    errors.paymentMethod !== undefined
  );
}
