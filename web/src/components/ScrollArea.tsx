import {
  forwardRef,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cn, slotClass, type SlotClassNames } from '../core';

export type MasonScrollOrientation = 'vertical' | 'horizontal' | 'both';
export type ScrollAreaSlot = 'root' | 'viewport';

export interface ScrollAreaProps extends ComponentPropsWithoutRef<'div'> {
  orientation?: MasonScrollOrientation;
  /** Optional max height constraint (number interpreted as `px`). */
  maxHeight?: number | string;
  /** Optional max width constraint (number interpreted as `px`). */
  maxWidth?: number | string;
  /** Automatically applies optical edge fade masks when content overflows. */
  fadeEdges?: boolean;
  /** Optional recessed CNC stone well framing around the scroll region. */
  carved?: boolean;
  classNames?: SlotClassNames<ScrollAreaSlot>;
  children: ReactNode;
}

/**
 * Architectural ScrollArea with thin honed scrollbars and passive-scroll optical edge fades.
 * Updates DOM data attributes directly (zero React re-renders during 120Hz wheel/trackpad scroll).
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  {
    orientation = 'vertical',
    maxHeight,
    maxWidth,
    fadeEdges = true,
    carved = false,
    className,
    classNames,
    style,
    children,
    ...props
  },
  ref,
) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !fadeEdges) return;

    const syncFades = () => {
      const canV = orientation === 'vertical' || orientation === 'both';
      const canH = orientation === 'horizontal' || orientation === 'both';
      const fadeTop = canV && el.scrollTop > 2;
      const fadeBottom = canV && el.scrollTop + el.clientHeight < el.scrollHeight - 2;
      const fadeLeft = canH && el.scrollLeft > 2;
      const fadeRight = canH && el.scrollLeft + el.clientWidth < el.scrollWidth - 2;

      el.toggleAttribute('data-fade-top', fadeTop);
      el.toggleAttribute('data-fade-bottom', fadeBottom);
      el.toggleAttribute('data-fade-left', fadeLeft);
      el.toggleAttribute('data-fade-right', fadeRight);
    };

    syncFades();
    el.addEventListener('scroll', syncFades, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncFades);
      ro.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', syncFades);
      ro?.disconnect();
    };
  }, [fadeEdges, orientation]);

  const viewportStyle: CSSProperties = {
    ...(maxHeight !== undefined
      ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight }
      : null),
    ...(maxWidth !== undefined
      ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }
      : null),
  };

  return (
    <div
      ref={ref}
      data-slot="scroll-area"
      data-orientation={orientation}
      data-mason-depth={carved ? 'carved' : 'flush'}
      className={cn(
        'mason-scroll-area relative min-w-0 min-h-0 overflow-hidden',
        carved && 'mason-scroll-area--carved rounded-[14px] mason-carved',
        classNames?.root,
        className,
      )}
      style={style}
      {...props}
    >
      <div
        ref={viewportRef}
        data-slot="viewport"
        tabIndex={0}
        className={cn(
          slotClass('mason-scroll-viewport size-full outline-none overscroll-contain', classNames, 'viewport'),
          orientation === 'vertical'
            ? 'mason-scroll-viewport--vertical overflow-y-auto overflow-x-hidden'
            : orientation === 'horizontal'
              ? 'mason-scroll-viewport--horizontal overflow-x-auto overflow-y-hidden'
              : 'mason-scroll-viewport--both overflow-auto',
          fadeEdges && 'mason-scroll-viewport--fade',
        )}
        style={viewportStyle}
      >
        {children}
      </div>
    </div>
  );
});
