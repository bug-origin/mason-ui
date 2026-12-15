import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn, mergeRefs, useCarvedPointerLightRef } from '../core';
import { MasonNumber } from '../components/MotionPrimitives';

export interface TelemetryCardProps extends ComponentPropsWithoutRef<'div'> {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  hint?: ReactNode;
  indicator?: ReactNode;
  hintTone?: 'muted' | 'emerald' | 'amber' | 'rose';
  /** Animate numeric values smoothly with 120Hz spring physics (default `true`). */
  animateValue?: boolean;
}

const HINT_TONE_CLASS = {
  muted: 'mason-telemetry-hint--muted text-mason-muted',
  emerald: 'mason-telemetry-hint--emerald text-mason-emerald',
  amber: 'mason-telemetry-hint--amber text-mason-amber',
  rose: 'mason-telemetry-hint--rose text-mason-rose',
} as const;

const GRID_COLUMNS_CLASS = {
  2: 'mason-telemetry-grid--2 grid-cols-2 max-[640px]:grid-cols-1',
  3: 'mason-telemetry-grid--3 grid-cols-3 max-[640px]:grid-cols-1',
  4: 'mason-telemetry-grid--4 grid-cols-4 max-[1080px]:grid-cols-2 max-[640px]:grid-cols-1',
} as const;

export const TelemetryCard = forwardRef<HTMLDivElement, TelemetryCardProps>(function TelemetryCard(
  {
    label,
    value,
    unit,
    hint,
    indicator,
    hintTone = 'muted',
    animateValue = true,
    className,
    ...props
  },
  ref,
) {
  const cardLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  const renderedValue =
    animateValue && typeof value === 'number' && Number.isFinite(value) ? (
      <MasonNumber value={value} />
    ) : (
      value
    );

  return (
    <div
      ref={mergeRefs(cardLightRef, ref)}
      data-slot="telemetry-card"
      className={cn(
        'mason-telemetry-card flex flex-col gap-2 min-w-0 px-[18px] py-4 rounded-mason-lg mason-extruded',
        className,
      )}
      {...props}
    >
      <div className="mason-telemetry-head flex items-center justify-between gap-2 min-w-0 text-[11.5px] font-medium text-mason-muted">
        <span>{label}</span>
        {indicator}
      </div>
      <strong className="mason-telemetry-value mason-tabular flex items-baseline flex-wrap gap-1.5 min-w-0 font-mason-display text-[22px] font-semibold tracking-[-0.025em] text-mason-ink leading-[1.2] [overflow-wrap:anywhere]">
        {renderedValue}
        {unit && (
          <span className="mason-telemetry-unit font-mason-sans text-[11.5px] font-medium text-mason-muted">
            {unit}
          </span>
        )}
      </strong>
      {hint && (
        <small className={cn('mason-telemetry-hint text-[11px] leading-[1.4]', HINT_TONE_CLASS[hintTone])}>
          {hint}
        </small>
      )}
    </div>
  );
});

export interface TelemetryGridProps extends ComponentPropsWithoutRef<'section'> {
  columns?: 2 | 3 | 4;
}

export const TelemetryGrid = forwardRef<HTMLElement, TelemetryGridProps>(function TelemetryGrid(
  { columns = 4, className, children, ...props },
  ref,
) {
  return (
    <section
      ref={ref}
      data-slot="telemetry-grid"
      className={cn('mason-telemetry-grid grid gap-3', GRID_COLUMNS_CLASS[columns], className)}
      {...props}
    >
      {children}
    </section>
  );
});
