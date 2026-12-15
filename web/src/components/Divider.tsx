import { forwardRef, type ComponentPropsWithoutRef } from 'react';

export interface DividerProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: 'horizontal' | 'vertical';
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = 'horizontal', className = '', ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation={orientation}
      data-slot="divider"
      className={`mason-divider mason-divider--${orientation} ${className}`.trim()}
      {...props}
    />
  );
});
