export interface CheckoutAddress {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
}

export interface CheckoutFormData {
  shipping: CheckoutAddress;
  sameAsShipping: boolean;
  billing: CheckoutAddress;
  paymentMethod: 'bacs' | 'cod';
  customerNote: string;
}

export type CheckoutFormErrors = Partial<{
  shipping: Partial<Record<keyof CheckoutAddress, string>>;
  billing: Partial<Record<keyof CheckoutAddress, string>>;
  paymentMethod: string;
}>;

export const EMPTY_ADDRESS: CheckoutAddress = {
  firstName: '',
  lastName: '',
  company: '',
  email: '',
  phone: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  postcode: '',
  country: 'MX',
};

export const INITIAL_CHECKOUT_FORM: CheckoutFormData = {
  shipping: { ...EMPTY_ADDRESS },
  sameAsShipping: true,
  billing: { ...EMPTY_ADDRESS },
  paymentMethod: 'bacs',
  customerNote: '',
};

export const PAYMENT_METHODS = {
  bacs: {
    id: 'bacs' as const,
    title: 'Transferencia Bancaria',
    description:
      'Realiza tu pago directamente en nuestra cuenta bancaria. Tu pedido se procesará una vez confirmado el pago.',
    icon: 'account_balance',
  },
  cod: {
    id: 'cod' as const,
    title: 'Pago Contra Entrega',
    description: 'Paga en efectivo al momento de recibir tu pedido.',
    icon: 'payments',
  },
};

export const MEXICO_STATES: Record<string, string> = {
  AG: 'Aguascalientes',
  BC: 'Baja California',
  BS: 'Baja California Sur',
  CM: 'Campeche',
  CS: 'Chiapas',
  CH: 'Chihuahua',
  CO: 'Coahuila',
  CL: 'Colima',
  DF: 'Ciudad de México',
  DG: 'Durango',
  GT: 'Guanajuato',
  GR: 'Guerrero',
  HG: 'Hidalgo',
  JA: 'Jalisco',
  ME: 'Estado de México',
  MI: 'Michoacán',
  MO: 'Morelos',
  NA: 'Nayarit',
  NL: 'Nuevo León',
  OA: 'Oaxaca',
  PU: 'Puebla',
  QE: 'Querétaro',
  QR: 'Quintana Roo',
  SL: 'San Luis Potosí',
  SI: 'Sinaloa',
  SO: 'Sonora',
  TB: 'Tabasco',
  TM: 'Tamaulipas',
  TL: 'Tlaxcala',
  VE: 'Veracruz',
  YU: 'Yucatán',
  ZA: 'Zacatecas',
};
