import { forwardRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../core';
import { masonSpringCeramic } from '../motion';
import { MasonNumber } from './MotionPrimitives';

export interface StoneMeterProps {
  label?: ReactNode;
  value: number;
  min?: number;
  max?: number;
  segments?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

/**
 * Recessed Architectural Jewel Segment Meter (嵌入式翡翠刻度条)
 * Individual carved stone LED cells transitioning from emerald → amber → rose at peak load,
 * with crisp spring illumination pop and 120Hz spring-interpolated readout.
 */
export const StoneMeter = forwardRef<HTMLDivElement, StoneMeterProps>(function StoneMeter(
  {
    label,
    value,
    min = 0,
    max = 100,
    segments = 20,
    formatValue = (v) => `${Math.round(v)}%`,
    className = '',
  },
  ref,
) {
  const ratio = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
  const activeCount = Math.round(ratio * segments);

  return (
    <div
      ref={ref}
      data-slot="stone-meter"
      className={cn('mason-meter flex flex-col gap-2 w-full', className)}
      role="meter"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={formatValue(value)}
    >
      {label && (
        <div className="mason-meter-head">
          <span className="mason-label">{label}</span>
          <span className="mason-meter-value mason-tabular">
            <MasonNumber value={value} format={formatValue} />
          </span>
        </div>
      )}
      <div className="mason-meter-trough">
        {Array.from({ length: segments }).map((_, index) => {
          const lit = index < activeCount;
          const pos = (index + 1) / segments;
          const zone = pos > 0.85 ? 'rose' : pos > 0.68 ? 'amber' : 'emerald';
          return (
            <motion.span
              key={index}
              initial={false}
              animate={{
                transform: lit ? 'scaleY(1)' : 'scaleY(0.84)',
                opacity: lit ? 1 : 0.72,
              }}
              transition={masonSpringCeramic}
              className={`mason-meter-cell mason-meter-cell--${zone} ${lit ? 'is-lit' : ''}`.trim()}
            />
          );
        })}
      </div>
    </div>
  );
});
