'use client';
import { type CheckoutAddress, type CheckoutFormErrors, MEXICO_STATES } from '../../types/checkout';
import CheckoutFormField from './CheckoutFormField';

interface CheckoutBillingFormProps {
  billing: CheckoutAddress;
  errors?: CheckoutFormErrors['billing'];
  onFieldChange: (field: keyof CheckoutAddress, value: string) => void;
}

export default function CheckoutBillingForm({
  billing,
  errors,
  onFieldChange,
}: CheckoutBillingFormProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <span className="material-symbols-outlined">receipt_long</span>
        Dirección de Facturación
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CheckoutFormField
          label="Nombre"
          name="billing-firstName"
          value={billing.firstName}
          onChange={(v) => onFieldChange('firstName', v)}
          error={errors?.firstName}
          autoComplete="billing given-name"
        />
        <CheckoutFormField
          label="Apellido"
          name="billing-lastName"
          value={billing.lastName}
          onChange={(v) => onFieldChange('lastName', v)}
          error={errors?.lastName}
          autoComplete="billing family-name"
        />
      </div>

      <CheckoutFormField
        label="Empresa"
        name="billing-company"
        value={billing.company}
        onChange={(v) => onFieldChange('company', v)}
        autoComplete="billing organization"
        required={false}
      />

      <CheckoutFormField
        label="Dirección"
        name="billing-address1"
        value={billing.address1}
        onChange={(v) => onFieldChange('address1', v)}
        error={errors?.address1}
        autoComplete="billing address-line1"
      />

      <CheckoutFormField
        label="Colonia / Referencia"
        name="billing-address2"
        value={billing.address2}
        onChange={(v) => onFieldChange('address2', v)}
        autoComplete="billing address-line2"
        required={false}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CheckoutFormField
          label="Ciudad"
          name="billing-city"
          value={billing.city}
          onChange={(v) => onFieldChange('city', v)}
          error={errors?.city}
          autoComplete="billing address-level2"
        />
        <div>
          <label htmlFor="billing-state" className="block text-sm font-medium mb-1.5">
            Estado <span className="text-red-500 ml-0.5">*</span>
          </label>
          <select
            id="billing-state"
            name="billing-state"
            value={billing.state}
            onChange={(e) => onFieldChange('state', e.target.value)}
            autoComplete="billing address-level1"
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
          name="billing-postcode"
          value={billing.postcode}
          onChange={(v) => onFieldChange('postcode', v)}
          error={errors?.postcode}
          autoComplete="billing postal-code"
          placeholder="00000"
        />
        <div>
          <label htmlFor="billing-country" className="block text-sm font-medium mb-1.5">
            País <span className="text-red-500 ml-0.5">*</span>
          </label>
          <select
            id="billing-country"
            name="billing-country"
            value={billing.country}
            onChange={(e) => onFieldChange('country', e.target.value)}
            autoComplete="billing country"
            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors outline-none"
          >
            <option value="MX">México</option>
          </select>
        </div>
      </div>
    </div>
  );
}
