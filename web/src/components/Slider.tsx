import {
  forwardRef,
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Label as AriaLabel,
  Slider as AriaSlider,
  SliderOutput as AriaSliderOutput,
  SliderThumb as AriaSliderThumb,
  SliderTrack as AriaSliderTrack,
  type SliderProps as AriaSliderProps,
  type SliderState,
} from 'react-aria-components';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from 'motion/react';
import { useReducedMotionPreference } from '../motion';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  type MasonControlSize,
  type SlotClassNames,
} from '../core';

export type SliderSlot =
  | 'root'
  | 'head'
  | 'label'
  | 'output'
  | 'trough'
  | 'track'
  | 'rail'
  | 'fill'
  | 'thumb';

export interface SliderProps extends Omit<AriaSliderProps<number>, 'className' | 'children'> {
  label?: ReactNode;
  size?: MasonControlSize;
  showOutput?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
  classNames?: SlotClassNames<SliderSlot>;
}

const SLIDER_TAP_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 34,
  mass: 0.55,
};

const SLIDER_SETTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 560,
  damping: 40,
  mass: 0.45,
};

const SLIDER_REBOUND_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 24,
  mass: 0.6,
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function snapToStep(raw: number, min: number, max: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  const clamped = Math.max(min, Math.min(max, raw));
  const decimals = (String(safeStep).split('.')[1] ?? '').length;
  const snapped = Math.round((clamped - min) / safeStep) * safeStep + min;
  const bounded = Math.max(min, Math.min(max, snapped));
  return decimals > 0 ? Number(bounded.toFixed(decimals)) : Math.round(bounded);
}

interface PointerSession {
  pointerId: number;
  startX: number;
  rect: DOMRect;
  directGrab: boolean;
}

interface SliderTrackCanvasProps {
  state: SliderState;
  minValue: number;
  maxValue: number;
  step: number;
  isDisabled: boolean;
  isVertical: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  troughRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  outputSpanRef: RefObject<HTMLSpanElement | null>;
  formatValue: (value: number) => string;
  classNames?: SlotClassNames<SliderSlot>;
}

function SliderTrackCanvas({
  state,
  minValue,
  maxValue,
  step,
  isDisabled,
  isVertical,
  rootRef,
  troughRef,
  trackRef,
  outputSpanRef,
  formatValue,
  classNames,
}: SliderTrackCanvasProps) {
  const reducedMotion = useReducedMotionPreference();
  const ratio = clamp01(state.getThumbPercent(0));
  const isAriaDragging = state.isThumbDragging(0);

  const visualRatio = useMotionValue(ratio);
  const overdragX = useMotionValue(0);

  const latestRatioRef = useRef(ratio);
  latestRatioRef.current = ratio;
  const formatRef = useRef(formatValue);
  formatRef.current = formatValue;

  const sessionRef = useRef<PointerSession | null>(null);
  const ratioAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const animTargetRef = useRef<number | null>(null);
  const overdragAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const cleanupListenersRef = useRef<(() => void) | null>(null);

  const springVisualTo = (target: number, options: typeof SLIDER_TAP_SPRING | typeof SLIDER_SETTLE_SPRING) => {
    if (animTargetRef.current !== null && Math.abs(animTargetRef.current - target) < 0.002) {
      return;
    }
    ratioAnimRef.current?.stop();
    animTargetRef.current = target;
    const ctrl = animate(visualRatio, target, {
      ...options,
      onComplete: () => {
        if (animTargetRef.current === target) animTargetRef.current = null;
      },
    });
    ratioAnimRef.current = ctrl;
  };

  // Toggle data-dragging directly on root & trough DOM nodes (zero parent React re-render on grab/release)
  useEffect(() => {
    const rootEl = rootRef.current;
    const troughEl = troughRef.current;
    if (isAriaDragging) {
      rootEl?.setAttribute('data-dragging', '');
      troughEl?.setAttribute('data-dragging', '');
    } else {
      rootEl?.removeAttribute('data-dragging');
      troughEl?.removeAttribute('data-dragging');
    }
  }, [isAriaDragging, rootRef, troughRef]);

  // Keep output readout phase-locked to visualRatio at 120Hz with zero React re-renders
  useEffect(() => {
    return visualRatio.on('change', (latest) => {
      const el = outputSpanRef.current;
      if (!el) return;
      const numeric = snapToStep(
        minValue + clamp01(latest) * (maxValue - minValue),
        minValue,
        maxValue,
        step,
      );
      el.textContent = formatRef.current(numeric);
    });
  }, [visualRatio, outputSpanRef, minValue, maxValue, step]);

  // Synchronize external / keyboard / non-pointer-drag changes smoothly
  useEffect(() => {
    const session = sessionRef.current;
    if (session && session.directGrab) return;

    if (reducedMotion || isVertical) {
      ratioAnimRef.current?.stop();
      animTargetRef.current = null;
      visualRatio.jump(ratio);
      if (outputSpanRef.current) {
        outputSpanRef.current.textContent = formatRef.current(state.values[0] ?? minValue);
      }
      return;
    }

    if (Math.abs(visualRatio.get() - ratio) < 0.0005) return;
    springVisualTo(ratio, SLIDER_TAP_SPRING);
  }, [ratio, reducedMotion, isVertical, visualRatio, outputSpanRef, state.values, minValue]);

  // Cleanup any active window listeners on unmount
  useEffect(() => {
    return () => {
      cleanupListenersRef.current?.();
      ratioAnimRef.current?.stop();
      overdragAnimRef.current?.stop();
    };
  }, []);

  function handlePointerDownCapture(e: ReactPointerEvent<HTMLDivElement>) {
    if (isDisabled || isVertical || e.button !== 0) return;
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return;

    cleanupListenersRef.current?.();
    overdragAnimRef.current?.stop();
    overdragX.set(0);

    const downRatio = clamp01((e.clientX - rect.left) / rect.width);
    const distFromThumbPx = Math.abs(downRatio - visualRatio.get()) * rect.width;
    const directGrab = distFromThumbPx <= 22;

    const session: PointerSession = {
      pointerId: e.pointerId,
      startX: e.clientX,
      rect,
      directGrab,
    };
    sessionRef.current = session;

    if (directGrab) {
      // Grabbed the thumb directly: 1:1 tracking with zero spring lag
      ratioAnimRef.current?.stop();
      animTargetRef.current = null;
      visualRatio.set(downRatio);
    } else if (reducedMotion) {
      ratioAnimRef.current?.stop();
      animTargetRef.current = null;
      visualRatio.jump(downRatio);
    } else {
      // Tapped track away from thumb: glide thumb + fill together with a crisp spring
      animTargetRef.current = null;
      springVisualTo(downRatio, SLIDER_TAP_SPRING);
    }

    const onWindowPointerMove = (moveEvent: PointerEvent) => {
      const active = sessionRef.current;
      if (!active || moveEvent.pointerId !== active.pointerId) return;

      const rawRatio = (moveEvent.clientX - active.rect.left) / active.rect.width;
      const clamped = clamp01(rawRatio);

      // Promote track tap into 1:1 drag immediately once pointer travels > 3px
      if (!active.directGrab && Math.abs(moveEvent.clientX - active.startX) > 3) {
        active.directGrab = true;
        ratioAnimRef.current?.stop();
        animTargetRef.current = null;
      }

      if (active.directGrab) {
        visualRatio.set(clamped);

        if (!reducedMotion) {
          if (rawRatio < 0) {
            overdragX.set(-Math.min(5, Math.pow(-rawRatio * 36, 0.72)));
          } else if (rawRatio > 1) {
            overdragX.set(Math.min(5, Math.pow((rawRatio - 1) * 36, 0.72)));
          } else if (overdragX.get() !== 0) {
            overdragX.set(0);
          }
        }
      }
    };

    const finishSession = (endEvent: PointerEvent) => {
      const active = sessionRef.current;
      if (!active || endEvent.pointerId !== active.pointerId) return;

      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;
      sessionRef.current = null;

      if (overdragX.get() !== 0) {
        overdragAnimRef.current?.stop();
        overdragAnimRef.current = reducedMotion
          ? (overdragX.jump(0), null)
          : animate(overdragX, 0, SLIDER_REBOUND_SPRING);
      }

      // Micro-settle to the exact quantized step position on release
      const target = latestRatioRef.current;
      if (Math.abs(visualRatio.get() - target) > 0.0005) {
        if (reducedMotion) {
          ratioAnimRef.current?.stop();
          animTargetRef.current = null;
          visualRatio.jump(target);
        } else {
          springVisualTo(target, active.directGrab ? SLIDER_SETTLE_SPRING : SLIDER_TAP_SPRING);
        }
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', finishSession, { passive: true });
    window.addEventListener('pointercancel', finishSession, { passive: true });

    cleanupListenersRef.current = () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', finishSession);
      window.removeEventListener('pointercancel', finishSession);
    };
  }

  // Unified GPU-composited transforms (zero layout thrash, zero fill/thumb desync)
  const assemblyTransform = useTransform(overdragX, (dx) =>
    dx === 0 ? 'translate3d(0px, 0px, 0px)' : `translate3d(${dx.toFixed(2)}px, 0px, 0px)`,
  );
  const fillTransform = useTransform(visualRatio, (r) => `scaleX(${clamp01(r).toFixed(5)})`);
  const thumbCarrierTransform = useTransform(
    visualRatio,
    (r) => `translate3d(${(clamp01(r) * 100).toFixed(4)}%, 0px, 0px)`,
  );

  return (
    <motion.div
      className="mason-slider-assembly relative size-full flex items-center will-change-transform"
      style={{ transform: assemblyTransform }}
      onPointerDownCapture={handlePointerDownCapture}
    >
      <div className="mason-slider-bar relative w-full flex items-center origin-center" aria-hidden="true">
        <div
          data-slot="rail"
          className={slotClass('mason-slider-rail size-full rounded-full', classNames, 'rail')}
        />
        <motion.div
          data-slot="fill"
          className={slotClass(
            'mason-slider-fill absolute inset-0 size-full rounded-full origin-left pointer-events-none will-change-transform',
            classNames,
            'fill',
          )}
          style={{ transform: fillTransform }}
        />
      </div>

      {/* Synchronized GPU-composited visual ceramic thumb locked 1:1 with fill */}
      <motion.div
        className="mason-slider-thumb-carrier absolute inset-0 pointer-events-none will-change-transform"
        style={{ transform: thumbCarrierTransform }}
        aria-hidden="true"
      >
        <span
          data-slot="thumb"
          data-mason-depth="raised"
          className={slotClass('mason-slider-thumb rounded-full grid place-items-center', classNames, 'thumb')}
        >
          <span className="mason-slider-thumb-core size-1.5 rounded-full" />
        </span>
      </motion.div>

      {/* Native React Aria thumb preserved for WCAG keyboard, ARIA & 44px grab hit target */}
      <AriaSliderThumb className="mason-slider-thumb-hitbox top-1/2 size-9 rounded-full bg-transparent border-0 outline-none cursor-grab" />
    </motion.div>
  );
}

const SLIDER_TROUGH_SIZE_CLASS: Record<MasonControlSize, string> = {
  sm: 'mason-control--sm h-mason-sm px-mason-px-sm rounded-mason-sm',
  md: 'mason-control--md h-mason-md px-mason-px-md rounded-mason-md',
  lg: 'mason-control--lg h-mason-lg px-mason-px-lg rounded-mason-md',
};

export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    label,
    size,
    showOutput = true,
    formatValue = (v) => `${v}%`,
    minValue = 0,
    maxValue = 100,
    step = 1,
    className,
    classNames,
    ...props
  },
  ref,
) {
  const sizeClass = size
    ? SLIDER_TROUGH_SIZE_CLASS[size]
    : 'h-mason-control px-mason-px-md rounded-mason-md';
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const outputSpanRef = useRef<HTMLSpanElement>(null);
  const troughLightRef = useCarvedPointerLight<HTMLDivElement>({
    disabled: Boolean(props.isDisabled),
  });

  return (
    <AriaSlider
      {...props}
      ref={mergeRefs(rootRef, ref)}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      data-slot="slider"
      className={cn('mason-slider flex flex-col gap-2 w-full', classNames?.root, className)}
    >
      {(label || showOutput) && (
        <div
          data-slot="head"
          className={slotClass(
            'mason-slider-head flex items-baseline justify-between gap-2.5',
            classNames,
            'head',
          )}
        >
          {label ? (
            <AriaLabel
              data-slot="label"
              className={slotClass(
                'mason-label text-[12px] font-semibold text-mason-ink tracking-[-0.01em]',
                classNames,
                'label',
              )}
            >
              {label}
            </AriaLabel>
          ) : (
            <span />
          )}
          {showOutput && (
            <AriaSliderOutput
              data-slot="output"
              className={slotClass(
                'mason-slider-output mason-tabular text-[13px] font-medium origin-right',
                classNames,
                'output',
              )}
            >
              {({ state }) => (
                <span ref={outputSpanRef}>{formatValue(state.values[0] ?? minValue)}</span>
              )}
            </AriaSliderOutput>
          )}
        </div>
      )}
      <div
        ref={troughLightRef}
        data-slot="trough"
        data-mason-depth="carved"
        data-mason-control={size}
        className={cn(
          'mason-slider-trough flex items-center',
          sizeClass,
          classNames?.trough,
        )}
      >
        <AriaSliderTrack
          ref={trackRef}
          data-slot="track"
          className={slotClass(
            'mason-slider-track relative size-full flex items-center cursor-pointer touch-none select-none',
            classNames,
            'track',
          )}
        >
          {({ state, isDisabled }) => (
            <SliderTrackCanvas
              state={state}
              minValue={minValue}
              maxValue={maxValue}
              step={step}
              isDisabled={isDisabled}
              isVertical={props.orientation === 'vertical'}
              rootRef={rootRef}
              troughRef={troughLightRef}
              trackRef={trackRef}
              outputSpanRef={outputSpanRef}
              formatValue={formatValue}
              classNames={classNames}
            />
          )}
        </AriaSliderTrack>
      </div>
    </AriaSlider>
  );
});
