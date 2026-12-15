import { forwardRef, useId, type ReactNode } from 'react';
import {
  Label,
  ProgressBar,
  type ProgressBarProps as AriaProgressBarProps,
} from 'react-aria-components';
import { cn, type SlotClassNames } from '../core';
import type { MasonProgressTone } from './Progress';

export type ProgressCircleSlot = 'root' | 'dial' | 'track' | 'fill' | 'value' | 'label';
export interface ProgressCircleProps extends Omit<AriaProgressBarProps, 'children' | 'className'> {
  label?: ReactNode;
  tone?: MasonProgressTone;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
  classNames?: SlotClassNames<ProgressCircleSlot>;
}

const GRADIENT_STOPS: Record<MasonProgressTone, [string, string]> = {
  emerald: ['#5eead4', '#059669'],
  amber: ['#fcd34d', '#d97706'],
  rose: ['#fda4af', '#e11d48'],
  stone: ['currentColor', 'currentColor'],
};

const DIAL_SIZE_CLASS = {
  sm: 'w-11 p-[3px]',
  md: 'w-[66px] p-1',
  lg: 'w-[86px] p-[5px]',
} as const;

const HUB_SIZE_CLASS = {
  sm: 'inset-2',
  md: 'inset-[11px]',
  lg: 'inset-3.5',
} as const;

const VALUE_SIZE_CLASS = {
  sm: 'text-[9.5px]',
  md: 'text-[12px]',
  lg: 'text-[16px]',
} as const;

export const ProgressCircle = forwardRef<HTMLDivElement, ProgressCircleProps>(
  function ProgressCircle(
    {
      label,
      size = 'md',
      tone = 'emerald',
      showValue = true,
      className,
      classNames,
      ...props
    },
    ref,
  ) {
    const gradId = useId();
    const [stopStart, stopEnd] = GRADIENT_STOPS[tone];

    return (
      <ProgressBar
        {...props}
        ref={ref}
        data-slot="progress-circle"
      data-size={size}
      data-tone={tone}
      className={cn(
        'mason-progress-circle inline-flex flex-col items-center gap-2',
        classNames?.root,
        className,
      )}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          <span
            data-slot="dial"
            data-mason-depth="carved"
            className={cn(
              'mason-progress-dial relative grid place-items-center aspect-square rounded-full mason-carved',
              DIAL_SIZE_CLASS[size],
              classNames?.dial,
            )}
          >
            <svg
              viewBox="0 0 48 48"
              fill="none"
              aria-hidden="true"
              data-indeterminate={isIndeterminate || undefined}
              className="relative z-[1] [grid-area:1/1] size-full overflow-visible"
            >
              {tone !== 'stone' && (
                <defs>
                  <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={stopStart} />
                    <stop offset="100%" stopColor={stopEnd} />
                  </linearGradient>
                </defs>
              )}
              <circle
                data-slot="track"
                className={cn('mason-progress-orbit', classNames?.track)}
                cx="24"
                cy="24"
                r="19.5"
              />
              <circle
                data-slot="fill"
                className={cn('mason-progress-arc', classNames?.fill)}
                cx="24"
                cy="24"
                r="19.5"
                stroke={tone === 'stone' ? 'currentColor' : `url(#${gradId})`}
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={isIndeterminate ? 74 : 100 - (percentage ?? 0)}
                opacity={!isIndeterminate && !percentage ? 0 : 1}
                transform="rotate(-90 24 24)"
              />
            </svg>
            <span
              className={cn(
                'mason-progress-hub absolute rounded-full z-[2] pointer-events-none',
                HUB_SIZE_CLASS[size],
              )}
              aria-hidden="true"
            />
            {showValue && !isIndeterminate && (
              <span
                aria-hidden="true"
                data-slot="value"
                className={cn(
                  'mason-circle-value relative z-[3] [grid-area:1/1] text-mason-ink font-mason-mono font-semibold leading-none tabular-nums tracking-[-0.03em]',
                  VALUE_SIZE_CLASS[size],
                  classNames?.value,
                )}
              >
                {valueText}
              </span>
            )}
          </span>
          {label != null && (
            <Label data-slot="label" className={cn('mason-label', classNames?.label)}>
              {label}
            </Label>
          )}
        </>
      )}
    </ProgressBar>
  );
});
