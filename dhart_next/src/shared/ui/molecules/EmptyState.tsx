import Link from 'next/link';
import { buttonVariants } from '../atoms/Button';

interface EmptyStateProps {
  icon: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  iconColor?: string;
}

export default function EmptyState({ icon, title, description, action, iconColor = 'text-gray-400' }: EmptyStateProps) {
  return (
    <div className="text-center py-16">
      <span className={`material-symbols-outlined ${iconColor} text-8xl mb-4`}>{icon}</span>
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      {description && (
        <p className="text-gray-600 dark:text-gray-400 mb-8">{description}</p>
      )}
      {action && (
        <Link href={action.href} className={buttonVariants({ variant: 'primary', size: 'md' })}>
          {action.label}
        </Link>
      )}
    </div>
  );
}
