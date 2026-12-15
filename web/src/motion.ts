import { useSyncExternalStore } from 'react';
import type { Transition, Variants } from 'motion/react';

/**
 * Mason UI Unified Motion Choreography (Compositor-Only · Weighted Stone Physics)
 *
 * Uses explicit `transform` strings across all Motion variants so animations
 * remain GPU compositor-accelerated across Motion 12–14+.
 * Springs are calibrated to feel like machined volcanic basalt & glazed ceramic:
 * poised, interruptible mid-flight, velocity-aware, and free of cheap rubber bounce.
 */

/** Strong ease-out curve for UI entrances, popovers, and tactile press release. */
export const masonEaseOut = [0.23, 1, 0.32, 1] as const;

/** Apple/iOS sheet deceleration curve for inspector drawers and side panels. */
export const masonEasePanel = [0.32, 0.72, 0, 1] as const;

/** Natural acceleration/deceleration curve for in-screen morphs and indicators. */
export const masonEaseInOut = [0.77, 0, 0.175, 1] as const;

/** Soft editorial curve for gentle fades and content reveals. */
export const masonEaseSoft = [0.45, 0, 0.2, 1] as const;

/** Weighted volcanic stone spring: heavy, poised, critically damped, zero wobble. */
export const masonSpringStone = {
  type: 'spring',
  stiffness: 260,
  damping: 29,
  mass: 1.12,
} as const satisfies Transition;

/** Glazed ceramic bead spring: crisp, responsive micro-feedback (Switch, Checkbox, Radio, Badge). */
export const masonSpringCeramic = {
  type: 'spring',
  stiffness: 480,
  damping: 32,
  mass: 0.72,
} as const satisfies Transition;

/** Machined rotary detent spring: smooth follow for knobs, dials, and sliders. */
export const masonSpringDetent = {
  type: 'spring',
  stiffness: 340,
  damping: 28,
  mass: 0.86,
} as const satisfies Transition;

/** Apple-style critically damped sheet spring for dialogs, drawers, and elevated panels. */
export const masonSpringSheet = {
  type: 'spring',
  bounce: 0,
  duration: 0.34,
} as const satisfies Transition;

/** Interruptible physical spring for sliding obsidian pill indicators (`SegmentedControl`, selectors). */
export const masonSpringPill = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.82,
} as const satisfies Transition;

/** Tighter spring for hairline tab indicators and compact selection rings. */
export const masonSpringIndicator = {
  type: 'spring',
  stiffness: 490,
  damping: 36,
  mass: 0.74,
} as const satisfies Transition;

/** Crisp spring for tactile snaps without overshoot. */
export const masonSpringSnappy = {
  type: 'spring',
  stiffness: 520,
  damping: 36,
  mass: 0.68,
} as const satisfies Transition;

/** Glass backdrop scrim fade for modals and drawers. */
export const masonBackdrop = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.2, ease: masonEaseOut },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Compositor-safe view crossfade for main stage transitions. */
export const masonViewSwap = {
  initial: { opacity: 0, transform: 'translateY(8px)' },
  animate: {
    opacity: 1,
    transform: 'translateY(0px)',
    transition: { duration: 0.22, ease: masonEaseOut },
  },
  exit: {
    opacity: 0,
    transform: 'translateY(-4px)',
    transition: { duration: 0.12, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Direction-aware panel swap (`custom`: `1` forward, `-1` backward). */
export const masonPanelTab = {
  initial: (dir = 1) => ({
    opacity: 0,
    transform: `translateX(${dir >= 0 ? 12 : -12}px)`,
  }),
  animate: {
    opacity: 1,
    transform: 'translateX(0px)',
    transition: { duration: 0.2, ease: masonEaseOut },
  },
  exit: (dir = 1) => ({
    opacity: 0,
    transform: `translateX(${dir >= 0 ? -10 : 10}px)`,
    transition: { duration: 0.12, ease: masonEaseOut },
  }),
} as const satisfies Variants;

/** Smooth slide-in/out for collapsible right inspector drawers. */
export const masonInspectorDrawer = {
  initial: { opacity: 0, transform: 'translateX(20px)' },
  animate: {
    opacity: 1,
    transform: 'translateX(0px)',
    transition: { duration: 0.24, ease: masonEasePanel },
  },
  exit: {
    opacity: 0,
    transform: 'translateX(16px)',
    transition: { duration: 0.15, ease: masonEasePanel },
  },
} as const satisfies Variants;

/** Trigger-anchored popover transition (never starts from `scale(0)`). */
export const masonPopover = {
  initial: { opacity: 0, transform: 'translateY(5px) scale(0.95)' },
  animate: {
    opacity: 1,
    transform: 'translateY(0px) scale(1)',
    transition: masonSpringSnappy,
  },
  exit: {
    opacity: 0,
    transform: 'translateY(3px) scale(0.97)',
    transition: { duration: 0.11, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Grounded modal entrance (centered origin, critically-damped spring enter, crisp exit). */
export const masonModal = {
  initial: { opacity: 0, transform: 'translateY(10px) scale(0.965)' },
  animate: {
    opacity: 1,
    transform: 'translateY(0px) scale(1)',
    transition: masonSpringSheet,
  },
  exit: {
    opacity: 0,
    transform: 'translateY(6px) scale(0.98)',
    transition: { duration: 0.13, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Grounded card arrival for approvals, telemetry updates, and interactive panels. */
export const masonCardArrive = {
  initial: { opacity: 0, transform: 'translateY(8px) scale(0.985)' },
  animate: {
    opacity: 1,
    transform: 'translateY(0px) scale(1)',
    transition: masonSpringSheet,
  },
  exit: {
    opacity: 0,
    transform: 'translateY(-4px) scale(0.985)',
    transition: { duration: 0.14, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Inline search bar reveal inside stage headers. */
export const masonSearchBar = {
  initial: { opacity: 0, transform: 'translateY(-8px) scale(0.99)' },
  animate: {
    opacity: 1,
    transform: 'translateY(0px) scale(1)',
    transition: { duration: 0.18, ease: masonEaseOut },
  },
  exit: {
    opacity: 0,
    transform: 'translateY(-6px) scale(0.99)',
    transition: { duration: 0.12, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Floating toast entrance & symmetric dismissal (spring arrival, swift exit). */
export const masonToast = {
  initial: { opacity: 0, transform: 'translateY(12px) scale(0.96)' },
  animate: {
    opacity: 1,
    transform: 'translateY(0px) scale(1)',
    transition: masonSpringSheet,
  },
  exit: {
    opacity: 0,
    transform: 'translateY(8px) scale(0.96)',
    transition: { duration: 0.15, ease: masonEaseOut },
  },
} as const satisfies Variants;

/** Smooth disclosure accordion body (height exception per animation guidelines). */
export const masonAccordionBody = {
  initial: { opacity: 0, height: 0 },
  animate: {
    opacity: 1,
    height: 'auto',
    transition: {
      height: { duration: 0.24, ease: masonEasePanel },
      opacity: { duration: 0.18, delay: 0.04, ease: masonEaseOut },
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      opacity: { duration: 0.1, ease: masonEaseOut },
      height: { duration: 0.2, ease: masonEasePanel },
    },
  },
} as const satisfies Variants;

/** Tight non-uniform stagger delay (capped at <= 200ms total per Motion Invariant #4). */
export function masonStaggerDelay(index: number, baseStepMs = 35, maxTotalMs = 190): number {
  if (index <= 0) return 0;
  // Slightly decelerating step so later items tighten naturally like a wave.
  const raw = Math.round(baseStepMs * Math.pow(index, 0.88));
  return Math.min(raw, maxTotalMs) / 1000;
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(listener: () => void) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

function getReducedMotionSnapshot() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(reducedMotionQuery).matches;
}

export function useReducedMotionPreference(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );
}
