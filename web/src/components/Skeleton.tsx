import { forwardRef, type CSSProperties, type Ref } from 'react';

export interface SkeletonProps {
  variant?: 'text' | 'rect' | 'circle';
  width?: number | string;
  height?: number | string;
  lines?: number;
  className?: string;
  style?: CSSProperties;
}

export const Skeleton = forwardRef<HTMLElement, SkeletonProps>(function Skeleton(
  { variant = 'rect', width, height, lines = 1, className = '', style },
  ref,
) {
  if (variant === 'text' && lines > 1) {
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        data-slot="skeleton"
        className={`mason-skeleton-stack ${className}`.trim()}
        aria-hidden="true"
      >
        {Array.from({ length: lines }).map((_, idx) => (
          <span
            key={idx}
            className="mason-skeleton mason-skeleton--text"
            style={{
              width: idx === lines - 1 ? '68%' : width ?? '100%',
              height: height ?? 13,
              ...style,
            }}
          />
        ))}
      </div>
    );
  }

  const defaultHeight = variant === 'text' ? 13 : variant === 'circle' ? 38 : 44;
  const defaultWidth = variant === 'circle' ? defaultHeight : '100%';

  return (
    <span
      ref={ref as Ref<HTMLSpanElement>}
      data-slot="skeleton"
      aria-hidden="true"
      className={`mason-skeleton mason-skeleton--${variant} ${className}`.trim()}
      style={{
        width: width ?? defaultWidth,
        height: height ?? defaultHeight,
        ...style,
      }}
    />
  );
});
