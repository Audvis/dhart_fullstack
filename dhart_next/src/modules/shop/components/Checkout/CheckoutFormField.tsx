'use client';

interface CheckoutFormFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
}

export default function CheckoutFormField({
  label,
  name,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  placeholder,
  required = true,
}: CheckoutFormFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-800 transition-colors
          ${
            error
              ? 'border-red-500 focus:ring-2 focus:ring-red-500/50'
              : 'border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary/50 focus:border-primary'
          }
          outline-none`}
      />
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
