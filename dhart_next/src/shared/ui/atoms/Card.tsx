import { type ReactNode } from 'react';

type CardVariant = 'default' | 'glass';

interface CardProps {
  variant?: CardVariant;
  hover?: boolean;
  padding?: boolean;
  className?: string;
  children: ReactNode;
}

export default function Card({
  variant = 'default',
  hover = false,
  padding = true,
  className = '',
  children,
}: CardProps) {
  const baseStyles =
    variant === 'glass'
      ? 'rounded-xl glass-card'
      : 'rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark shadow-card dark:shadow-card-dark';

  const hoverStyles = hover
    ? 'hover:-translate-y-0.5 hover:shadow-card-hover dark:hover:shadow-card-dark-hover hover:border-primary/30 transition-all duration-300'
    : '';

  return (
    <div className={`${baseStyles} ${hoverStyles} ${padding ? 'p-6' : ''} ${className}`}>
      {children}
    </div>
  );
}
