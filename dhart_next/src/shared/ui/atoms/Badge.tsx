import { type ReactNode } from 'react';

type BadgeVariant = 'default' | 'primary' | 'outline';

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
  primary: 'bg-primary/20 text-primary',
  outline: 'border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300',
};

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

export default function Badge({ variant = 'default', className = '', children }: BadgeProps) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
