import React from 'react';
import { cn } from '../../lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'ui-input min-h-[120px] resize-none border border-border bg-background/60 text-sm font-medium shadow-inner shadow-black/5 focus-visible:ring-ring focus-visible:outline-none',
      className,
    )}
    {...props}
  />
));

Textarea.displayName = 'Textarea';

