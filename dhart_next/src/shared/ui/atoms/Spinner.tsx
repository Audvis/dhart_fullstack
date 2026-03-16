type SpinnerSize = 'sm' | 'md' | 'lg';

const sizeStyles: Record<SpinnerSize, string> = {
  sm: 'text-3xl',
  md: 'text-5xl',
  lg: 'text-8xl',
};

interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

export default function Spinner({ size = 'md', label, className = '' }: SpinnerProps) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <span className={`material-symbols-outlined text-primary animate-spin ${sizeStyles[size]}`}>
        progress_activity
      </span>
      {label && <p className="mt-4 text-lg">{label}</p>}
    </div>
  );
}
