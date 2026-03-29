import { create } from 'zustand';
import {
  type CheckoutFormData,
  type CheckoutFormErrors,
  type CheckoutAddress,
  INITIAL_CHECKOUT_FORM,
  EMPTY_ADDRESS,
} from '../types/checkout';

interface CheckoutStore {
  formData: CheckoutFormData;
  errors: CheckoutFormErrors;
  isSubmitting: boolean;

  // Actions
  setShippingField: (field: keyof CheckoutAddress, value: string) => void;
  setBillingField: (field: keyof CheckoutAddress, value: string) => void;
  setSameAsShipping: (value: boolean) => void;
  setPaymentMethod: (method: 'bacs' | 'cod') => void;
  setCustomerNote: (note: string) => void;
  setErrors: (errors: CheckoutFormErrors) => void;
  setIsSubmitting: (value: boolean) => void;
  prefillFromUser: (firstName: string, lastName: string, email: string) => void;
  resetForm: () => void;
}

export const useCheckoutStore = create<CheckoutStore>()((set) => ({
  formData: {
    ...INITIAL_CHECKOUT_FORM,
    shipping: { ...EMPTY_ADDRESS },
    billing: { ...EMPTY_ADDRESS },
  },
  errors: {},
  isSubmitting: false,

  setShippingField: (field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        shipping: { ...state.formData.shipping, [field]: value },
      },
      errors: {
        ...state.errors,
        shipping: state.errors.shipping
          ? { ...state.errors.shipping, [field]: undefined }
          : undefined,
      },
    })),

  setBillingField: (field, value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        billing: { ...state.formData.billing, [field]: value },
      },
      errors: {
        ...state.errors,
        billing: state.errors.billing ? { ...state.errors.billing, [field]: undefined } : undefined,
      },
    })),

  setSameAsShipping: (value) =>
    set((state) => ({
      formData: {
        ...state.formData,
        sameAsShipping: value,
        billing: value ? { ...EMPTY_ADDRESS } : state.formData.billing,
      },
    })),

  setPaymentMethod: (method) =>
    set((state) => ({
      formData: { ...state.formData, paymentMethod: method },
      errors: { ...state.errors, paymentMethod: undefined },
    })),

  setCustomerNote: (note) =>
    set((state) => ({
      formData: { ...state.formData, customerNote: note },
    })),

  setErrors: (errors) => set({ errors }),

  setIsSubmitting: (value) => set({ isSubmitting: value }),

  prefillFromUser: (firstName, lastName, email) =>
    set((state) => ({
      formData: {
        ...state.formData,
        shipping: {
          ...state.formData.shipping,
          firstName: state.formData.shipping.firstName || firstName,
          lastName: state.formData.shipping.lastName || lastName,
          email: state.formData.shipping.email || email,
        },
      },
    })),

  resetForm: () =>
    set({
      formData: {
        ...INITIAL_CHECKOUT_FORM,
        shipping: { ...EMPTY_ADDRESS },
        billing: { ...EMPTY_ADDRESS },
      },
      errors: {},
      isSubmitting: false,
    }),
}));
