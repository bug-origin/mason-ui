import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { mergeRefs, useCarvedPointerLightRef } from '../core';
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

export const TelemetryCard = forwardRef<HTMLDivElement, TelemetryCardProps>(function TelemetryCard(
  {
    label,
    value,
    unit,
    hint,
    indicator,
    hintTone = 'muted',
    animateValue = true,
    className = '',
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
      className={`mason-telemetry-card ${className}`.trim()}
      {...props}
    >
      <div className="mason-telemetry-head">
        <span>{label}</span>
        {indicator}
      </div>
      <strong className="mason-telemetry-value mason-tabular">
        {renderedValue}
        {unit && <span className="mason-telemetry-unit">{unit}</span>}
      </strong>
      {hint && (
        <small className={`mason-telemetry-hint mason-telemetry-hint--${hintTone}`}>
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
  { columns = 4, className = '', children, ...props },
  ref,
) {
  return (
    <section
      ref={ref}
      data-slot="telemetry-grid"
      className={`mason-telemetry-grid mason-telemetry-grid--${columns} ${className}`.trim()}
      {...props}
    >
      {children}
    </section>
  );
});
