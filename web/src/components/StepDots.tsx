import { forwardRef } from 'react';
import { motion } from 'motion/react';
import { masonSpringPill, useReducedMotionPreference } from '../motion';
import { cn, slotClass, type SlotClassNames } from '../core/cn';
import { mergeRefs } from '../core/refs';
import { useCarvedPointerLight } from '../core/pointer-light';

export type StepDotsSize = 'sm' | 'md';
export type StepDotsSlot = 'root' | 'list' | 'item' | 'dot' | 'active' | 'completed' | 'upcoming';

export interface StepDotItem {
  id?: string;
  label?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

export interface StepDotsProps {
  /** Total step count (e.g. `4`) or a descriptor array of steps. */
  steps: number | readonly StepDotItem[];
  /** Zero-based active step index. */
  value: number;
  /** Optional callback invoked when the user clicks a step dot to jump. */
  onStepChange?: (index: number) => void;
  /** Compact `'sm'` (24px capsule) or standard `'md'` (28px capsule). */
  size?: StepDotsSize;
  /** Accessible landmark label for the step navigation capsule. */
  ariaLabel?: string;
  className?: string;
  classNames?: SlotClassNames<StepDotsSlot>;
}

/**
 * Recessed `mason-carved` onboarding & wizard step indicator.
 * The active dot morphs smoothly into an elongated stone pill via Motion
 * `layout` + `masonSpringPill`, completed steps illuminate in mineral emerald
 * (`--mason-emerald`), and upcoming steps remain quiet stone muted dots.
 */
export const StepDots = forwardRef<HTMLElement, StepDotsProps>(function StepDots(
  {
    steps,
    value,
    onStepChange,
    size = 'md',
    ariaLabel = 'Progress steps',
    className,
    classNames,
  },
  ref,
) {
  const reducedMotion = useReducedMotionPreference();
  const lightRef = useCarvedPointerLight<HTMLElement>({
    trackFocus: false,
    restEdge: 'bottom',
  });

  const normalizedSteps: readonly StepDotItem[] =
    typeof steps === 'number'
      ? Array.from({ length: Math.max(0, Math.floor(steps)) }, (_, idx) => ({
          id: `step-${idx}`,
        }))
      : steps;

  const count = normalizedSteps.length;
  const activeIndex = count > 0 ? Math.min(Math.max(0, Math.floor(value)), count - 1) : -1;
  const interactive = typeof onStepChange === 'function';

  const rootSizeClass =
    size === 'sm' ? 'mason-step-dots--sm h-6 px-2.5' : 'mason-step-dots--md h-7 px-3';
  const listGapClass = size === 'sm' ? 'gap-1.5' : 'gap-2';

  return (
    <nav
      ref={mergeRefs(lightRef, ref)}
      aria-label={ariaLabel}
      data-slot="step-dots"
      data-size={size}
      data-mason-depth="carved"
      className={cn(
        'mason-step-dots inline-flex items-center justify-center rounded-full mason-carved select-none',
        rootSizeClass,
        classNames?.root,
        className,
      )}
    >
      <ol
        data-slot="list"
        className={cn(
          'mason-step-dots-list inline-flex items-center list-none m-0 p-0',
          listGapClass,
          classNames?.list,
        )}
      >
        {normalizedSteps.map((step, idx) => {
          const isActive = idx === activeIndex;
          const isCompleted = idx < activeIndex;
          const state = isActive ? 'active' : isCompleted ? 'completed' : 'upcoming';
          const stepLabel =
            step.ariaLabel ?? step.label ?? `Step ${idx + 1} of ${count}`;

          const dotSizeClass =
            size === 'sm'
              ? isActive
                ? 'w-[18px] h-1.5'
                : 'w-1.5 h-1.5'
              : isActive
                ? 'w-6 h-2'
                : 'w-2 h-2';

          const dotToneClass = isActive
            ? cn(
                'mason-step-dot--active bg-[var(--mason-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.28)]',
                classNames?.active,
              )
            : isCompleted
              ? cn(
                  'mason-step-dot--completed bg-[var(--mason-emerald)] shadow-[0_0_6px_color-mix(in_srgb,var(--mason-emerald)_42%,transparent)]',
                  classNames?.completed,
                )
              : cn(
                  'mason-step-dot--upcoming bg-[color-mix(in_srgb,var(--mason-muted)_42%,transparent)]',
                  classNames?.upcoming,
                );

          const dotVisual = (
            <motion.span
              layout={!reducedMotion}
              transition={reducedMotion ? { duration: 0 } : masonSpringPill}
              data-slot="dot"
              data-state={state}
              className={cn(
                'mason-step-dot block rounded-full transition-colors duration-200',
                dotSizeClass,
                dotToneClass,
                classNames?.dot,
              )}
              aria-hidden="true"
            />
          );

          return (
            <li
              key={step.id ?? idx}
              data-slot="item"
              data-state={state}
              className={slotClass(
                'mason-step-dots-item inline-flex items-center justify-center',
                classNames,
                'item',
              )}
            >
              {interactive ? (
                <button
                  type="button"
                  disabled={step.disabled}
                  aria-label={stepLabel}
                  aria-current={isActive ? 'step' : undefined}
                  data-state={state}
                  onClick={() => onStepChange(idx)}
                  className={cn(
                    'mason-step-dots-trigger inline-flex items-center justify-center p-1 -m-1 rounded-full border-0 bg-transparent cursor-pointer outline-none focus-visible:mason-focus-ring',
                    step.disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
                  )}
                >
                  {dotVisual}
                </button>
              ) : (
                <span
                  aria-label={stepLabel}
                  aria-current={isActive ? 'step' : undefined}
                  data-state={state}
                  className="inline-flex items-center justify-center"
                >
                  {dotVisual}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

/** Convenience alias for `<StepDots>` in onboarding and wizard flows. */
export const Stepper = StepDots;
