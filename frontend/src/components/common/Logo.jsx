import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export function BrandMark({ className = 'h-6 w-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="24" height="24" rx="6" className="fill-brand" />
      <path
        d="M6.5 8h11M6.5 12h7.5M6.5 16h4"
        className="stroke-brand-foreground"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="17" cy="12" r="1.5" className="fill-brand-foreground/80" />
    </svg>
  );
}

export function Logo({ to = '/', className, compact = false, light = false }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2.5 font-display font-semibold tracking-tight focus-visible:outline-none',
        light ? 'text-white' : 'text-foreground',
        className
      )}
    >
      <BrandMark className="h-6 w-6 shrink-0" />
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight">
          FeatureFlow
        </span>
      )}
    </Link>
  );
}
