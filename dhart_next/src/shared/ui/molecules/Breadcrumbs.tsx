import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 py-4">
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-2">
          {index > 0 && <span className="text-gray-600 dark:text-gray-400 text-sm">/</span>}
          {item.href ? (
            <Link
              className="text-gray-600 dark:text-gray-400 hover:text-primary text-sm font-medium"
              href={item.href}
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-gray-900 dark:text-gray-100 text-sm font-medium">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
