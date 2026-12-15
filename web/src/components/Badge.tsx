import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '../core';

export type MasonBadgeTone =
  | 'neutral'
  | 'stone'
  | 'emerald'
  | 'amber'
  | 'lavender'
  | 'rose'
  | 'blue';

const BADGE_TONE_CLASS: Record<MasonBadgeTone, string> = {
  neutral: 'mason-badge--neutral border bg-mason-well border-mason-border text-mason-body',
  stone: 'mason-badge--stone mason-extruded-pill',
  emerald:
    'mason-badge--emerald border bg-mason-emerald-bg border-mason-emerald-border text-mason-emerald',
  amber: 'mason-badge--amber border bg-mason-amber-bg border-mason-amber-border text-mason-amber',
  lavender:
    'mason-badge--lavender border bg-mason-lavender-bg border-mason-lavender-border text-mason-lavender',
  rose: 'mason-badge--rose border bg-mason-rose-bg border-mason-rose-border text-mason-rose',
  blue: 'mason-badge--blue border bg-mason-blue-bg border-mason-blue-border text-mason-blue',
};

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
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <span
      ref={ref}
      data-slot="badge"
      className={cn(
        'mason-badge inline-flex items-center gap-[5px] h-[22px] px-2 rounded-mason-xs text-[11px] font-medium leading-none whitespace-nowrap',
        BADGE_TONE_CLASS[tone],
        mono && 'mason-badge--mono font-mason-mono text-[10.5px] tabular-nums',
        className,
      )}
      {...props}
    >
      {dot && (
        <i
          className={cn(
            'mason-beacon-dot inline-block size-[7px] rounded-full shrink-0',
            `mason-beacon-dot--${tone}`,
            pulse && 'mason-beacon-dot--pulse',
          )}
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

const STATUS_TEXT_CLASS: Record<MasonBeaconStatus, string> = {
  online: 'mason-status--online text-mason-emerald',
  idle: 'mason-status--idle text-mason-emerald',
  thinking: 'mason-status--thinking text-mason-blue',
  working: 'mason-status--working text-mason-amber',
  error: 'mason-status--error text-mason-rose',
  offline: 'mason-status--offline text-mason-muted',
};

export interface StatusBeaconProps extends ComponentPropsWithoutRef<'span'> {
  status: MasonBeaconStatus;
  label?: ReactNode;
  pulse?: boolean;
}

export const StatusBeacon = forwardRef<HTMLSpanElement, StatusBeaconProps>(function StatusBeacon(
  { status, label, pulse, className, ...props },
  ref,
) {
  const shouldPulse = pulse ?? (status === 'working' || status === 'thinking');
  return (
    <span
      ref={ref}
      data-slot="status-beacon"
      className={cn(
        'mason-status inline-flex items-center gap-1.5 text-[11.5px] font-medium',
        STATUS_TEXT_CLASS[status],
        className,
      )}
      {...props}
    >
      <i
        className={cn(
          'mason-beacon-dot inline-block size-[7px] rounded-full shrink-0',
          `mason-status-dot--${status}`,
          shouldPulse && 'mason-beacon-dot--pulse',
        )}
        aria-hidden="true"
      />
      {label}
    </span>
  );
});
