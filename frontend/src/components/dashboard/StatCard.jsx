import { cn } from '@/utils/cn';

export function StatCard({ title, value, subtitle, className }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-surface px-4 py-4',
        className
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <div className="mt-1.5 flex items-baseline gap-2">
        <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
          {value}
        </p>
        {subtitle && (
          <span className="text-xs text-muted-foreground">{subtitle}</span>
        )}
      </div>
    </div>
  );
}
