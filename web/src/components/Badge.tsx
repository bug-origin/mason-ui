import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export type MasonBadgeTone =
  | 'neutral'
  | 'stone'
  | 'emerald'
  | 'amber'
  | 'lavender'
  | 'rose'
  | 'blue';

export interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  tone?: MasonBadgeTone;
  mono?: boolean;
  dot?: boolean;
  pulse?: boolean;
  icon?: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    tone = 'neutral',
    mono = false,
    dot = false,
    pulse = false,
    icon,
    className = '',
    children,
    ...props
  },
  ref,
) {
  const classes = [
    'mason-badge',
    `mason-badge--${tone}`,
    mono ? 'mason-badge--mono' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span ref={ref} data-slot="badge" className={classes} {...props}>
      {dot && (
        <i
          className={`mason-beacon-dot mason-beacon-dot--${tone} ${pulse ? 'mason-beacon-dot--pulse' : ''}`.trim()}
          aria-hidden="true"
        />
      )}
      {icon}
      {children}
    </span>
  );
});

export type MasonBeaconStatus =
  | 'online'
  | 'idle'
  | 'thinking'
  | 'working'
  | 'error'
  | 'offline';

export interface StatusBeaconProps extends ComponentPropsWithoutRef<'span'> {
  status: MasonBeaconStatus;
  label?: ReactNode;
  pulse?: boolean;
}

export const StatusBeacon = forwardRef<HTMLSpanElement, StatusBeaconProps>(function StatusBeacon(
  { status, label, pulse, className = '', ...props },
  ref,
) {
  const shouldPulse = pulse ?? (status === 'working' || status === 'thinking');
  return (
    <span
      ref={ref}
      data-slot="status-beacon"
      className={`mason-status mason-status--${status} ${className}`.trim()}
      {...props}
    >
      <i
        className={`mason-beacon-dot mason-status-dot--${status} ${shouldPulse ? 'mason-beacon-dot--pulse' : ''}`.trim()}
        aria-hidden="true"
      />
      {label}
    </span>
  );
});
