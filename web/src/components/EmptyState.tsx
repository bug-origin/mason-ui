import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '../core';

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
    className,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="empty-state"
      className={cn(
        'mason-empty flex flex-col items-center justify-center text-center',
        variant === 'hero' ? 'mason-empty--hero px-6 py-10' : 'mason-empty--compact px-4 py-6',
        className,
      )}
      {...props}
    >
      {icon && (
        <span
          className={
            variant === 'hero'
              ? 'mason-cove-emblem relative inline-grid place-items-center size-14 rounded-[16px] mb-3.5'
              : 'mason-empty-icon inline-grid place-items-center size-10 rounded-mason-md mason-carved text-mason-muted mb-2.5'
          }
          aria-hidden="true"
        >
          {emblemBeacon && variant === 'hero' && (
            <i className="mason-cove-emblem-beacon absolute top-[7px] end-[7px] size-[7px] rounded-full bg-mason-beacon [box-shadow:0_0_8px_rgba(25,184,138,0.85)]" />
          )}
          {icon}
        </span>
      )}
      <p
        className={cn(
          'mason-empty-title m-0 font-mason-display font-semibold text-mason-ink',
          variant === 'hero' ? 'text-[19px] tracking-[-0.02em]' : 'text-[13.5px]',
        )}
      >
        {title}
      </p>
      {description && (
        <small className="mason-empty-desc block mt-[5px] max-w-[360px] text-[12px] text-mason-muted leading-[1.55]">
          {description}
        </small>
      )}
      {action && <div className="mason-empty-action mt-3.5">{action}</div>}
    </div>
  );
});
