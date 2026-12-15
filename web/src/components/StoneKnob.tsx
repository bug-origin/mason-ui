import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from 'motion/react';
import { cn } from '../core';
import { masonSpringCeramic, useReducedMotionPreference } from '../motion';

export interface StoneKnobProps {
  label?: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: number;
  formatValue?: (value: number) => string;
  /** Fired each time the value snaps across a step (ideal for subtle mechanical detent audio). */
  onTick?: () => void;
  disabled?: boolean;
  className?: string;
}

const MIN_ANGLE = -135;
const MAX_ANGLE = 135;
const TICK_COUNT = 25;
const ARC_RADIUS = 46;
const DIAL_CENTER = 60;
const CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
const TOTAL_ARC = CIRCUMFERENCE * (270 / 360);

// Precompute static radial tick geometry once at module load (0 allocations / 0 trig per render)
const KNOB_TICKS = Array.from({ length: TICK_COUNT }, (_, i) => {
  const t = i / (TICK_COUNT - 1);
  const deg = MIN_ANGLE + t * (MAX_ANGLE - MIN_ANGLE) - 90;
  const rad = (deg * Math.PI) / 180;
  const inner = i % 6 === 0 ? 52.5 : 54.2;
  const outer = 57.5;
  return {
    t,
    x1: Number((DIAL_CENTER + Math.cos(rad) * inner).toFixed(2)),
    y1: Number((DIAL_CENTER + Math.sin(rad) * inner).toFixed(2)),
    x2: Number((DIAL_CENTER + Math.cos(rad) * outer).toFixed(2)),
    y2: Number((DIAL_CENTER + Math.sin(rad) * outer).toFixed(2)),
  };
});

const KNOB_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 28,
  mass: 0.78,
};

const KNOB_SETTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 34,
  mass: 0.62,
};

/**
 * CNC-Milled Rotary Stone Hardware Dial (精雕旋钮)
 * Features 25 precomputed radial tick marks, phase-locked GPU emerald arc,
 * 1:1 direct pointer tracking during drag with detent spring settle on release,
 * and zero-rerender 120Hz tick & readout synchronization.
 */
export const StoneKnob = forwardRef<HTMLDivElement, StoneKnobProps>(function StoneKnob(
  {
    label,
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    size = 112,
    formatValue = (v) => `${Math.round(v)}`,
    onTick,
    disabled = false,
    className = '',
  },
  ref,
) {
  const labelId = useId();
  const dragRef = useRef<{ startY: number; startVal: number } | null>(null);
  const lastStepRef = useRef<number>(value);
  const animRef = useRef<AnimationPlaybackControls | null>(null);
  const tickRefs = useRef<(SVGLineElement | null)[]>([]);
  const readoutRef = useRef<HTMLElement>(null);
  const formatRef = useRef(formatValue);
  formatRef.current = formatValue;
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotionPreference();

  const clampAndStep = useCallback(
    (raw: number) => {
      const clamped = Math.max(min, Math.min(max, raw));
      const stepped = Math.round((clamped - min) / step) * step + min;
      return Math.max(min, Math.min(max, Number(stepped.toFixed(6))));
    },
    [min, max, step],
  );

  const commit = useCallback(
    (nextRaw: number) => {
      const next = clampAndStep(nextRaw);
      if (next !== lastStepRef.current) {
        lastStepRef.current = next;
        onTick?.();
        onChange(next);
      }
    },
    [clampAndStep, onChange, onTick],
  );

  const ratio = max > min ? (value - min) / (max - min) : 0;
  const targetAngle = MIN_ANGLE + ratio * (MAX_ANGLE - MIN_ANGLE);
  const angleMv = useMotionValue(targetAngle);

  // Phase-lock 25 tick LEDs & tabular readout directly to angleMv at 120Hz (zero extra spring, zero SVG diff)
  useEffect(() => {
    const syncVisuals = (deg: number) => {
      const t = Math.max(0, Math.min(1, (deg - MIN_ANGLE) / (MAX_ANGLE - MIN_ANGLE)));
      for (let i = 0; i < KNOB_TICKS.length; i++) {
        const line = tickRefs.current[i];
        if (!line) continue;
        line.classList.toggle('is-lit', KNOB_TICKS[i].t <= t + 0.001);
      }
      if (readoutRef.current) {
        const stepped = clampAndStep(min + t * (max - min));
        const text = formatRef.current(stepped);
        if (readoutRef.current.textContent !== text) {
          readoutRef.current.textContent = text;
        }
      }
    };
    syncVisuals(angleMv.get());
    return angleMv.on('change', syncVisuals);
  }, [angleMv, clampAndStep, min, max]);

  useEffect(() => {
    lastStepRef.current = value;
    if (dragRef.current) return;
    animRef.current?.stop();
    if (reducedMotion) {
      angleMv.jump(targetAngle);
    } else {
      animRef.current = animate(angleMv, targetAngle, KNOB_SPRING);
    }
  }, [value, targetAngle, reducedMotion, angleMv]);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  const capTransform = useTransform(angleMv, (deg) => `rotate(${deg.toFixed(2)}deg)`);
  const arcDashArray = useTransform(angleMv, (deg) => {
    const t = Math.max(0, Math.min(1, (deg - MIN_ANGLE) / (MAX_ANGLE - MIN_ANGLE)));
    return `${(TOTAL_ARC * t).toFixed(2)} ${CIRCUMFERENCE.toFixed(2)}`;
  });

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    animRef.current?.stop();
    dragRef.current = { startY: e.clientY, startVal: value };
    setDragging(true);
    e.currentTarget.focus();
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragRef.current || disabled) return;
    const dy = dragRef.current.startY - e.clientY;
    const span = max - min;
    const sensitivity = span / 150;
    const rawNext = Math.max(min, Math.min(max, dragRef.current.startVal + dy * sensitivity));
    // 1:1 immediate visual rotation following pointer with zero spring drag-lag
    const nextRatio = span > 0 ? (rawNext - min) / span : 0;
    angleMv.set(MIN_ANGLE + nextRatio * (MAX_ANGLE - MIN_ANGLE));
    commit(rawNext);
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (dragRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore if already released */
      }
      dragRef.current = null;
      setDragging(false);

      // Crisp micro-detent settle to exact stepped angle on release
      const finalRatio = max > min ? (lastStepRef.current - min) / (max - min) : 0;
      const finalAngle = MIN_ANGLE + finalRatio * (MAX_ANGLE - MIN_ANGLE);
      animRef.current?.stop();
      if (reducedMotion) {
        angleMv.jump(finalAngle);
      } else {
        animRef.current = animate(angleMv, finalAngle, KNOB_SETTLE_SPRING);
      }
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const largeStep = step * 10;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      commit(value + step);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      commit(value - step);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      commit(value + largeStep);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      commit(value - largeStep);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commit(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      commit(max);
    }
  }

  return (
    <div
      ref={ref}
      data-slot="stone-knob"
      className={cn(
        'mason-knob inline-flex flex-col items-center gap-3 select-none',
        disabled && 'is-disabled',
        dragging && 'is-dragging',
        className,
      )}
    >
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : 'Rotary control'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={formatValue(value)}
        aria-disabled={disabled || undefined}
        className="mason-knob-dial"
        style={{ width: size, height: size }}
        onPointerEnter={() => !disabled && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        onWheel={(e) => {
          if (disabled) return;
          e.preventDefault();
          commit(value + (e.deltaY < 0 ? step : -step));
        }}
      >
        {/* Precomputed Tick Ring & Phase-Locked GPU Emerald Arc Gauge */}
        <svg viewBox="0 0 120 120" className="mason-knob-svg" aria-hidden="true">
          {KNOB_TICKS.map((tick, i) => (
            <line
              key={i}
              ref={(el) => {
                tickRefs.current[i] = el;
              }}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              className={`mason-knob-tick ${tick.t <= ratio + 0.001 ? 'is-lit' : ''}`.trim()}
            />
          ))}
          {/* Recessed groove track */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r={ARC_RADIUS}
            fill="none"
            className="mason-knob-arc-track"
            strokeDasharray={`${TOTAL_ARC} ${CIRCUMFERENCE}`}
            transform={`rotate(135 ${DIAL_CENTER} ${DIAL_CENTER})`}
          />
          {/* Luminous emerald arc synchronized 1:1 to cap */}
          <motion.circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r={ARC_RADIUS}
            fill="none"
            className="mason-knob-arc-fill"
            style={{ strokeDasharray: arcDashArray }}
            transform={`rotate(135 ${DIAL_CENTER} ${DIAL_CENTER})`}
          />
        </svg>

        {/* Recessed Milled Well + Rotating Sculpted Stone Cap */}
        <motion.div
          className="mason-knob-well"
          animate={{
            transform: dragging
              ? 'scale(0.955)'
              : hovered
                ? 'scale(1.035)'
                : 'scale(1)',
          }}
          transition={masonSpringCeramic}
        >
          <motion.div
            className="mason-knob-cap"
            style={{ transform: capTransform }}
          >
            <span className="mason-knob-notch" aria-hidden="true" />
          </motion.div>
        </motion.div>
      </div>

      <div className="mason-knob-readout">
        {label && (
          <span id={labelId} className="mason-knob-label">
            {label}
          </span>
        )}
        <strong ref={readoutRef} className="mason-knob-value mason-tabular">
          {formatValue(clampAndStep(value))}
        </strong>
      </div>
    </div>
  );
});
