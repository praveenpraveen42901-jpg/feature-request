import { PRIORITY_CONFIG } from '@/utils/constants';
import { cn } from '@/utils/cn';

export function PriorityBadge({ priority, className }) {
  const config = PRIORITY_CONFIG[priority] || {
    label: priority,
  };

  const textClass =
    priority === 'HIGH'
      ? 'text-red-600 dark:text-red-400'
      : priority === 'MEDIUM'
      ? 'text-foreground'
      : 'text-muted-foreground';

  return (
    <span
      className={cn(
        'inline-flex items-center text-xs font-medium whitespace-nowrap',
        textClass,
        className
      )}
    >
      {config.label}
    </span>
  );
}
