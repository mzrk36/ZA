import React from 'react';
import { cn } from '../../lib/utils';

export type BadgeVariant = 'neutral' | 'success' | 'warning' | 'accent';

const variantStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-muted text-muted-foreground',
  success: 'bg-emerald-500/15 text-emerald-400',
  warning: 'bg-amber-500/15 text-amber-400',
  accent: 'bg-accent/10 text-accent-foreground',
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export const Badge: React.FC<BadgeProps> = ({ className, variant = 'neutral', ...props }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
      variantStyles[variant],
      className,
    )}
    {...props}
  />
);

