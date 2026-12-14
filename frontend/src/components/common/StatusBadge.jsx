import { STATUS_CONFIG } from '@/utils/constants';
import { cn } from '@/utils/cn';

export function StatusBadge({ status, className }) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    dotClass: 'bg-muted-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium text-foreground whitespace-nowrap',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-2 w-2 shrink-0 rounded-full', config.dotClass)}
      />
      <span>{config.label}</span>
    </span>
  );
}
