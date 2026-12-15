import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from 'motion/react';
import { Check } from 'lucide-react';
import { masonEaseOut, masonSpringCeramic } from '../motion';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type MasonControlSize,
  type SlotClassNames,
} from '../core';

export type HoldButtonSlot = 'root' | 'base' | 'fill';

export interface HoldButtonProps {
  children: ReactNode;
  confirmedLabel?: ReactNode;
  /** Hold duration in milliseconds before committing (default 950ms). */
  durationMs?: number;
  size?: MasonControlSize;
  tone?: 'emerald' | 'amber' | 'rose';
  onCommit: () => void;
  disabled?: boolean;
  className?: string;
  classNames?: SlotClassNames<HoldButtonSlot>;
}

/**
 * Tactile Hold-to-Commit Carved Stone Button
 * Drives a numeric `MotionValue` (0 → 1) mapped frame-by-frame to rounded `clip-path`,
 * avoiding Chromium/WebKit WAAPI discrete `inset(... round ...)` flips while staying
 * 100% interruptible and zero-rerender during the hold sweep.
 */
export const HoldButton = forwardRef<HTMLButtonElement, HoldButtonProps>(function HoldButton(
  {
    children,
    confirmedLabel,
    durationMs = 950,
    size,
    tone = 'emerald',
    onCommit,
    disabled = false,
    className,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedConfirmed = confirmedLabel ?? messages.holdConfirmed;
  const [holding, setHolding] = useState(false);
  const [committed, setCommitted] = useState(false);
  const resetRef = useRef<number | null>(null);
  const animRef = useRef<AnimationPlaybackControls | null>(null);
  const lightRef = useCarvedPointerLight<HTMLButtonElement>({
    disabled: Boolean(disabled || holding || committed),
    trackFocus: false,
    directional: true,
  });

  const fillRadius = size === 'sm' ? '5px' : '6.5px';
  const progress = useMotionValue(0);
  const fillClipPath = useTransform(
    progress,
    (p) => `inset(0% ${((1 - p) * 100).toFixed(2)}% 0% 0% round ${fillRadius})`,
  );
  const fillOpacity = useTransform(progress, [0, 0.015], [0, 1]);

  const stopAnim = useCallback(() => {
    if (animRef.current) {
      animRef.current.stop();
      animRef.current = null;
    }
  }, []);

  const cancelHold = useCallback(() => {
    setHolding(false);
    if (committed) return;
    stopAnim();
    if (progress.get() > 0) {
      animRef.current = animate(progress, 0, {
        duration: 0.22,
        ease: masonEaseOut,
      });
    }
  }, [committed, progress, stopAnim]);

  const startHold = useCallback(() => {
    if (disabled || committed) return;
    stopAnim();
    setHolding(true);
    const current = progress.get();
    const remaining = Math.max(0.05, (1 - current) * (durationMs / 1000));
    animRef.current = animate(progress, 1, {
      duration: remaining,
      ease: 'linear',
      onComplete: () => {
        animRef.current = null;
        setHolding(false);
        setCommitted(true);
        onCommit();
        resetRef.current = window.setTimeout(() => {
          setCommitted(false);
          animRef.current = animate(progress, 0, {
            duration: 0.26,
            ease: masonEaseOut,
          });
        }, 1500);
      },
    });
  }, [disabled, committed, durationMs, onCommit, progress, stopAnim]);

  useEffect(() => {
    return () => {
      stopAnim();
      if (resetRef.current !== null) window.clearTimeout(resetRef.current);
    };
  }, [stopAnim]);

  const labelContent = (
    <AnimatePresence mode="wait" initial={false}>
      {committed ? (
        <motion.span
          key="committed"
          className="mason-hold-label-inner"
          initial={{ opacity: 0, transform: 'scale(0.88)' }}
          animate={{ opacity: 1, transform: 'scale(1)' }}
          exit={{ opacity: 0, transform: 'scale(0.92)' }}
          transition={masonSpringCeramic}
        >
          <Check size={14} aria-hidden="true" />
          <span>{resolvedConfirmed}</span>
        </motion.span>
      ) : (
        <motion.span
          key="idle"
          className="mason-hold-label-inner"
          initial={{ opacity: 0, transform: 'scale(0.94)' }}
          animate={{ opacity: 1, transform: 'scale(1)' }}
          exit={{ opacity: 0, transform: 'scale(0.94)' }}
          transition={{ duration: 0.14, ease: masonEaseOut }}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );

  return (
    <motion.button
      ref={mergeRefs(lightRef, ref)}
      type="button"
      disabled={disabled}
      data-slot="hold-button"
      data-tone={tone}
      data-mason-depth="raised"
      data-mason-control={size}
      data-mason-interactive="key"
      animate={{
        transform: holding
          ? 'translateY(1px) scale(0.972)'
          : committed
            ? 'scale(1.012)'
            : 'scale(1)',
      }}
      transition={masonSpringCeramic}
      className={cn(
        'mason-hold-btn relative inline-flex items-center justify-center h-mason-control px-mason-px-lg rounded-mason-md font-mason-sans text-mason-md font-medium cursor-pointer overflow-hidden select-none',
        size && `mason-control--${size}`,
        `mason-hold-btn--${tone}`,
        holding && 'is-holding',
        committed && 'is-committed',
        classNames?.root,
        className,
      )}
      style={{ '--mason-hold-dur': `${durationMs}ms` } as CSSProperties}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        startHold();
      }}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          cancelHold();
        }
      }}
    >
      <span
        data-slot="base"
        className={slotClass(
          'mason-hold-base inline-flex items-center justify-center gap-[7px] whitespace-nowrap',
          classNames,
          'base',
        )}
      >
        {labelContent}
      </span>
      <motion.span
        data-slot="fill"
        className={slotClass(
          'mason-hold-fill absolute inset-[3px] inline-flex items-center justify-center gap-[7px] whitespace-nowrap rounded-[var(--mason-hold-fill-r)] border border-transparent text-white font-medium pointer-events-none',
          classNames,
          'fill',
        )}
        aria-hidden="true"
        style={{ clipPath: fillClipPath, opacity: fillOpacity }}
      >
        {committed ? (
          <>
            <Check size={14} />
            <span>{resolvedConfirmed}</span>
          </>
        ) : (
          children
        )}
      </motion.span>
    </motion.button>
  );
});
