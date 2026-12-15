import { forwardRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { masonSpringDetent } from '../motion';
import { MasonNumber } from './MotionPrimitives';
import { cn, slotClass, useMasonMessages, type SlotClassNames } from '../core';

export type MasonProgressTone = 'emerald' | 'amber' | 'rose' | 'stone';
export type ProgressBarSlot = 'root' | 'head' | 'label' | 'value' | 'track' | 'fill';

export interface ProgressBarProps {
  label?: ReactNode;
  value?: number;
  min?: number;
  max?: number;
  tone?: MasonProgressTone;
  size?: 'sm' | 'md';
  isIndeterminate?: boolean;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
  classNames?: SlotClassNames<ProgressBarSlot>;
}

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  {
    label,
    value = 0,
    min = 0,
    max = 100,
    tone = 'emerald',
    size = 'md',
    isIndeterminate = false,
    showValue = true,
    formatValue = (v) => `${Math.round(v)}%`,
    className,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const safeValue = Number.isFinite(value)
    ? Math.max(min, Math.min(max, value))
    : min;
  const ratio = max > min ? (safeValue - min) / (max - min) : 0;

  return (
    <div
      ref={ref}
      data-slot="progress"
      data-tone={tone}
      className={cn(
        'mason-progress flex flex-col gap-1.5 w-full',
        `mason-progress--${size}`,
        classNames?.root,
        className,
      )}
      role="progressbar"
      aria-label={typeof label === 'string' ? label : messages.progressDefaultLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={isIndeterminate ? undefined : safeValue}
      aria-valuetext={isIndeterminate ? messages.progressIndeterminate : formatValue(safeValue)}
    >
      {(label || (showValue && !isIndeterminate)) && (
        <div
          data-slot="head"
          className={slotClass(
            'mason-progress-head flex items-baseline justify-between gap-2.5',
            classNames,
            'head',
          )}
        >
          {label ? (
            <span data-slot="label" className={slotClass('mason-label', classNames, 'label')}>
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && !isIndeterminate && (
            <span
              data-slot="value"
              className={slotClass(
                'mason-progress-value mason-tabular font-mason-mono text-[12px] font-semibold text-mason-ink',
                classNames,
                'value',
              )}
            >
              <MasonNumber value={safeValue} format={formatValue} />
            </span>
          )}
        </div>
      )}
      <div
        data-slot="track"
        data-mason-depth="carved"
        className={slotClass(
          cn(
            'mason-progress-track relative w-full rounded-full bg-mason-well border border-mason-border-strong [box-shadow:var(--mason-recess)] overflow-hidden',
            size === 'sm' ? 'h-[7px] p-px' : 'h-2.5 p-0.5',
          ),
          classNames,
          'track',
        )}
      >
        {isIndeterminate ? (
          <span
            data-slot="fill"
            className={cn(
              'mason-progress-beam block w-[34%] h-full rounded-full',
              `mason-progress-fill--${tone}`,
              classNames?.fill,
            )}
          />
        ) : (
          <motion.span
            data-slot="fill"
            className={cn(
              'mason-progress-fill block size-full rounded-full origin-left',
              `mason-progress-fill--${tone}`,
              classNames?.fill,
            )}
            initial={false}
            animate={{ transform: `scaleX(${ratio})` }}
            transition={masonSpringDetent}
          />
        )}
      </div>
    </div>
  );
});

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  tone?: 'emerald' | 'current';
  label?: string;
  className?: string;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = 'md', tone = 'emerald', label, className },
  ref,
) {
  const messages = useMasonMessages();
  const dim = size === 'sm' ? 16 : size === 'lg' ? 28 : 20;
  return (
    <span
      ref={ref}
      role="status"
      aria-label={label ?? messages.spinnerDefaultLabel}
      data-slot="spinner"
      data-tone={tone}
      className={cn(
        'mason-spinner inline-flex items-center justify-center shrink-0',
        tone === 'emerald' ? 'mason-spinner--emerald text-mason-emerald' : 'mason-spinner--current text-current',
        className,
      )}
      style={{ width: dim, height: dim }}
    >
      <svg viewBox="0 0 24 24" fill="none" className="mason-spinner-svg size-full" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2.5" />
        <path
          d="M12 2.5A9.5 9.5 0 0 1 21.5 12"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
});
