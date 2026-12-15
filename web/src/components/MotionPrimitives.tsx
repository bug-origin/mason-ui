import { forwardRef, useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion, useSpring } from 'motion/react';
import {
  masonEaseOut,
  masonPanelTab,
  masonViewSwap,
  useReducedMotionPreference,
} from '../motion';
import { mergeRefs } from '../core';

export interface MasonStagePresenceProps {
  /** Unique key identifying the current active stage or panel view. */
  stageKey: string | number;
  /** Optional directional hint (`1` forward, `-1` backward) for horizontal panel tabs. */
  direction?: number;
  /** Layout presence mode. Defaults to `'wait'` for full stages, `'popLayout'` for compact cards. */
  mode?: 'wait' | 'popLayout' | 'sync';
  className?: string;
  children: ReactNode;
}

/**
 * Silky GPU-composited stage/tab swap container.
 * Uses horizontal directional slide when `direction` is supplied, vertical architectural
 * glide otherwise, and automatically collapses to pure opacity crossfade under reduced motion.
 */
export const MasonStagePresence = forwardRef<HTMLDivElement, MasonStagePresenceProps>(
  function MasonStagePresence(
    { stageKey, direction, mode = 'wait', className = '', children },
    ref,
  ) {
    const reducedMotion = useReducedMotionPreference();
    const isDirectional = direction !== undefined;

    return (
      <AnimatePresence mode={mode} initial={false} custom={direction}>
        <motion.div
          ref={ref}
          key={stageKey}
          custom={direction}
          className={className || undefined}
          variants={
            reducedMotion
              ? {
                  initial: { opacity: 0 },
                  animate: { opacity: 1, transition: { duration: 0.14, ease: masonEaseOut } },
                  exit: { opacity: 0, transition: { duration: 0.1, ease: masonEaseOut } },
                }
              : isDirectional
                ? masonPanelTab
                : masonViewSwap
          }
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  },
);

export interface MasonRevealProps {
  /** Non-uniform stagger delay in seconds (e.g. `masonStaggerDelay(i)`). */
  delay?: number;
  /** Vertical entrance travel distance in px (default `10`). */
  distance?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Compositor-only architectural entrance wrapper (`transform` string + `opacity`).
 * Collapses delay and travel automatically under `prefers-reduced-motion: reduce`.
 */
export const MasonReveal = forwardRef<HTMLDivElement, MasonRevealProps>(function MasonReveal(
  { delay = 0, distance = 10, className = '', children },
  ref,
) {
  const reducedMotion = useReducedMotionPreference();

  return (
    <motion.div
      ref={ref}
      className={className || undefined}
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, transform: `translateY(${distance}px)` }
      }
      animate={
        reducedMotion
          ? { opacity: 1, transition: { duration: 0.16, ease: masonEaseOut } }
          : {
              opacity: 1,
              transform: 'translateY(0px)',
              transition: { duration: 0.28, delay, ease: masonEaseOut },
            }
      }
    >
      {children}
    </motion.div>
  );
});

export interface MasonNumberProps {
  /** Numeric value to interpolate smoothly via critically-damped spring physics. */
  value: number;
  /** Formatting function applied on every frame (default integer rounding). */
  format?: (value: number) => string;
  className?: string;
}

/**
 * Zero-rerender 120Hz spring-interpolated tabular numeric readout.
 * Writes directly to DOM `textContent` via a `useSpring` subscription so React
 * never re-renders while numbers roll smoothly.
 */
export const MasonNumber = forwardRef<HTMLSpanElement, MasonNumberProps>(function MasonNumber(
  { value, format = (n) => `${Math.round(n)}`, className = '' },
  ref,
) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const formatRef = useRef(format);
  formatRef.current = format;
  const reducedMotion = useReducedMotionPreference();

  const spring = useSpring(value, {
    stiffness: 220,
    damping: 30,
    mass: 0.85,
  });

  useEffect(() => {
    if (reducedMotion) {
      spring.jump(value);
      if (spanRef.current) {
        spanRef.current.textContent = formatRef.current(value);
      }
      return;
    }
    spring.set(value);
  }, [value, reducedMotion, spring]);

  useEffect(() => {
    return spring.on('change', (latest) => {
      if (spanRef.current) {
        spanRef.current.textContent = formatRef.current(latest);
      }
    });
  }, [spring]);

  return (
    <span ref={mergeRefs(spanRef, ref)} className={`mason-tabular ${className}`.trim()}>
      {format(value)}
    </span>
  );
});
