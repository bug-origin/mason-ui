import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export interface EmptyStateProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  variant?: 'compact' | 'hero';
  emblemBeacon?: boolean;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  {
    icon,
    title,
    description,
    action,
    variant = 'compact',
    emblemBeacon = variant === 'hero',
    className = '',
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="empty-state"
      className={`mason-empty mason-empty--${variant} ${className}`.trim()}
      {...props}
    >
      {icon && (
        <span
          className={variant === 'hero' ? 'mason-cove-emblem' : 'mason-empty-icon'}
          aria-hidden="true"
        >
          {emblemBeacon && variant === 'hero' && (
            <i className="mason-cove-emblem-beacon" />
          )}
          {icon}
        </span>
      )}
      <p className="mason-empty-title">{title}</p>
      {description && <small className="mason-empty-desc">{description}</small>}
      {action && <div className="mason-empty-action">{action}</div>}
    </div>
  );
});
