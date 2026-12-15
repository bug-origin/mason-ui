import { forwardRef, type CSSProperties, type Ref } from 'react';
import { cn } from '../core';

export interface SkeletonProps {
  variant?: 'text' | 'rect' | 'circle';
  width?: number | string;
  height?: number | string;
  lines?: number;
  className?: string;
  style?: CSSProperties;
}

const SKELETON_BASE =
  'mason-skeleton relative block overflow-hidden bg-mason-well border border-mason-border [box-shadow:var(--mason-recess)]';

export const Skeleton = forwardRef<HTMLElement, SkeletonProps>(function Skeleton(
  { variant = 'rect', width, height, lines = 1, className, style },
  ref,
) {
  if (variant === 'text' && lines > 1) {
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        data-slot="skeleton"
        className={cn('mason-skeleton-stack flex flex-col gap-2 w-full', className)}
        aria-hidden="true"
      >
        {Array.from({ length: lines }).map((_, idx) => (
          <span
            key={idx}
            className={cn(SKELETON_BASE, 'mason-skeleton--text rounded-mason-xs')}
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
  const radiusClass =
    variant === 'text'
      ? 'mason-skeleton--text rounded-mason-xs'
      : variant === 'circle'
        ? 'mason-skeleton--circle rounded-full'
        : 'mason-skeleton--rect rounded-mason-sm';

  return (
    <span
      ref={ref as Ref<HTMLSpanElement>}
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(SKELETON_BASE, radiusClass, className)}
      style={{
        width: width ?? defaultWidth,
        height: height ?? defaultHeight,
        ...style,
      }}
    />
  );
});
