import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../core';

export interface DividerProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: 'horizontal' | 'vertical';
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = 'horizontal', className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation={orientation}
      data-slot="divider"
      className={cn(
        'mason-divider bg-mason-divider',
        orientation === 'horizontal'
          ? 'mason-divider--horizontal w-full h-px [box-shadow:0_1px_0_var(--mason-divider-shadow)]'
          : 'mason-divider--vertical w-px self-stretch min-h-6 [box-shadow:1px_0_0_var(--mason-divider-shadow)]',
        className,
      )}
      {...props}
    />
  );
});
