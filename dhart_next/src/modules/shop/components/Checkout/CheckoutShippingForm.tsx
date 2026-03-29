'use client';
import { type CheckoutAddress, type CheckoutFormErrors, MEXICO_STATES } from '../../types/checkout';
import CheckoutFormField from './CheckoutFormField';

interface CheckoutShippingFormProps {
  shipping: CheckoutAddress;
  errors?: CheckoutFormErrors['shipping'];
  onFieldChange: (field: keyof CheckoutAddress, value: string) => void;
}

export default function CheckoutShippingForm({
  shipping,
  errors,
  onFieldChange,
}: CheckoutShippingFormProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined">local_shipping</span>
        Dirección de Envío
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CheckoutFormField
          label="Nombre"
          name="shipping-firstName"
          value={shipping.firstName}
          onChange={(v) => onFieldChange('firstName', v)}
          error={errors?.firstName}
          autoComplete="shipping given-name"
        />
        <CheckoutFormField
          label="Apellido"
          name="shipping-lastName"
          value={shipping.lastName}
          onChange={(v) => onFieldChange('lastName', v)}
          error={errors?.lastName}
          autoComplete="shipping family-name"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CheckoutFormField
          label="Email"
          name="shipping-email"
          value={shipping.email}
          onChange={(v) => onFieldChange('email', v)}
          error={errors?.email}
          type="email"
          autoComplete="shipping email"
        />
        <CheckoutFormField
          label="Teléfono"
          name="shipping-phone"
          value={shipping.phone}
          onChange={(v) => onFieldChange('phone', v)}
          error={errors?.phone}
          type="tel"
          autoComplete="shipping tel"
          placeholder="+52 ..."
        />
      </div>

      <CheckoutFormField
        label="Empresa"
        name="shipping-company"
        value={shipping.company}
        onChange={(v) => onFieldChange('company', v)}
        autoComplete="shipping organization"
        required={false}
      />

      <CheckoutFormField
        label="Dirección"
        name="shipping-address1"
        value={shipping.address1}
        onChange={(v) => onFieldChange('address1', v)}
        error={errors?.address1}
        autoComplete="shipping address-line1"
        placeholder="Calle, número exterior e interior"
      />

      <CheckoutFormField
        label="Colonia / Referencia"
        name="shipping-address2"
        value={shipping.address2}
        onChange={(v) => onFieldChange('address2', v)}
        autoComplete="shipping address-line2"
        required={false}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CheckoutFormField
          label="Ciudad"
          name="shipping-city"
          value={shipping.city}
          onChange={(v) => onFieldChange('city', v)}
          error={errors?.city}
          autoComplete="shipping address-level2"
        />
        <div>
          <label htmlFor="shipping-state" className="block text-sm font-medium mb-1.5">
            Estado <span className="text-red-500 ml-0.5">*</span>
          </label>
          <select
            id="shipping-state"
            name="shipping-state"
            value={shipping.state}
            onChange={(e) => onFieldChange('state', e.target.value)}
            autoComplete="shipping address-level1"
            className={`w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-800 transition-colors outline-none
              ${
                errors?.state
                  ? 'border-red-500 focus:ring-2 focus:ring-red-500/50'
                  : 'border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary/50 focus:border-primary'
              }`}
          >
            <option value="">Seleccionar estado</option>
            {Object.entries(MEXICO_STATES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
          {errors?.state && <p className="mt-1 text-sm text-red-500">{errors.state}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CheckoutFormField
          label="Código Postal"
          name="shipping-postcode"
          value={shipping.postcode}
          onChange={(v) => onFieldChange('postcode', v)}
          error={errors?.postcode}
          autoComplete="shipping postal-code"
          placeholder="00000"
        />
        <div>
          <label htmlFor="shipping-country" className="block text-sm font-medium mb-1.5">
            País <span className="text-red-500 ml-0.5">*</span>
          </label>
          <select
            id="shipping-country"
            name="shipping-country"
            value={shipping.country}
            onChange={(e) => onFieldChange('country', e.target.value)}
            autoComplete="shipping country"
            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors outline-none"
          >
            <option value="MX">México</option>
          </select>
        </div>
      </div>
    </div>
  );
}
