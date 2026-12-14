import * as React from 'react';
import { cn } from '@/utils/cn';

function Badge({ className, variant = 'default', ...props }) {
  const variants = {
    default: 'border-transparent bg-primary/10 text-primary',
    secondary: 'border-border bg-elevated text-muted-foreground',
    outline: 'border-border text-foreground',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
        variants[variant] || variants.default,
        className
      )}
      {...props}
    />
  );
}

export { Badge };
