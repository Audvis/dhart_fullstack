import { type ButtonHTMLAttributes, type ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-black font-bold hover:scale-[1.02] hover:shadow-glow active:scale-[0.98]',
  secondary:
    'border border-gray-300 dark:border-white/15 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800',
  ghost: 'text-primary font-semibold hover:bg-primary/10',
  danger: 'text-red-500 hover:bg-red-500/10 font-semibold',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-8 text-base',
  lg: 'h-14 px-6 text-lg',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
} = {}) {
  return [
    'inline-flex items-center justify-center gap-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && 'w-full',
  ]
    .filter(Boolean)
    .join(' ');
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button className={`${buttonVariants({ variant, size, fullWidth })} ${className}`} {...rest}>
      {children}
    </button>
  );
}
