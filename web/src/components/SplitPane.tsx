import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  assignRef,
  cn,
  slotClass,
  useCarvedPointerLightRef,
  useMasonMessages,
  type SlotClassNames,
} from '../core';

export type MasonSplitOrientation = 'horizontal' | 'vertical';
export type SplitPaneSlot = 'root' | 'primary' | 'handle' | 'grip' | 'secondary';

export interface SplitPaneProps {
  /** Split axis: `'horizontal'` places panes side-by-side; `'vertical'` stacks top-to-bottom. */
  orientation?: MasonSplitOrientation;
  /** Primary pane content (left or top). */
  primary: ReactNode;
  /** Secondary pane content (right or bottom). */
  secondary: ReactNode;
  /** Initial primary ratio in `[0.1, 0.9]` (default `0.42`). */
  defaultRatio?: number;
  /** Minimum ratio allowed for primary pane (default `0.2`). */
  minRatio?: number;
  /** Maximum ratio allowed for primary pane (default `0.8`). */
  maxRatio?: number;
  /** Optional `localStorage` key for persisting the user's split ratio. */
  storageKey?: string;
  /** Accessible label for the draggable separator handle. */
  handleLabel?: string;
  /** Called continuously when the split ratio changes. */
  onRatioChange?: (ratio: number) => void;
  /** Optional explicit container height (number interpreted as `px`). */
  height?: number | string;
  /** Optional architectural stone frame around the split container. */
  framed?: boolean;
  className?: string;
  classNames?: SlotClassNames<SplitPaneSlot>;
  style?: CSSProperties;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function readStoredRatio(key: string | undefined, fallback: number, min: number, max: number): number {
  if (!key || typeof window === 'undefined') return clamp(fallback, min, max);
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number.parseFloat(raw) : Number.NaN;
    if (Number.isFinite(parsed)) return clamp(parsed, min, max);
  } catch {
    // Ignore storage privacy restrictions
  }
  return clamp(fallback, min, max);
}

/**
 * 120fps Pointer-Capture Resizable SplitPane with CNC-milled stone separator grip.
 * - Updates `--mason-split-ratio` directly on the container during drag (zero React re-renders per pixel).
 * - Double-click handle resets smoothly to `defaultRatio`.
 * - Full keyboard navigation (`ArrowLeft/Right` or `ArrowUp/Down`, `Home`, `End`, `Enter` to reset).
 */
export const SplitPane = forwardRef<HTMLDivElement, SplitPaneProps>(function SplitPane(
  {
    orientation = 'horizontal',
    primary,
    secondary,
    defaultRatio = 0.42,
    minRatio = 0.2,
    maxRatio = 0.8,
    storageKey,
    handleLabel,
    onRatioChange,
    height,
    framed = true,
    className,
    classNames,
    style,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedHandleLabel = handleLabel ?? messages.splitPaneHandleLabel;
  const safeMin = clamp(minRatio, 0.08, 0.88);
  const safeMax = clamp(maxRatio, safeMin + 0.04, 0.92);
  const safeDefault = clamp(defaultRatio, safeMin, safeMax);

  const [ratio, setRatio] = useState<number>(() =>
    readStoredRatio(storageKey, safeDefault, safeMin, safeMax),
  );
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const splitLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: !framed,
  });
  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      splitLightRef(node);
      assignRef(ref, node);
    },
    [splitLightRef, ref],
  );
  const ratioRef = useRef(ratio);
  const rectRef = useRef<{ start: number; size: number } | null>(null);

  const commitRatio = useCallback(
    (next: number, persist: boolean) => {
      const clamped = clamp(next, safeMin, safeMax);
      ratioRef.current = clamped;
      const root = rootRef.current;
      if (root) {
        root.style.setProperty('--mason-split-ratio', `${(clamped * 100).toFixed(2)}%`);
      }
      onRatioChange?.(clamped);
      if (persist) {
        setRatio(clamped);
        if (storageKey && typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(storageKey, clamped.toFixed(4));
          } catch {
            // Ignore storage errors
          }
        }
      }
    },
    [safeMin, safeMax, onRatioChange, storageKey],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (root) {
      root.style.setProperty('--mason-split-ratio', `${(ratioRef.current * 100).toFixed(2)}%`);
    }
  }, [ratio]);

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      rectRef.current =
        orientation === 'horizontal'
          ? { start: rect.left, size: Math.max(1, rect.width) }
          : { start: rect.top, size: Math.max(1, rect.height) };
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    },
    [orientation],
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!rectRef.current) return;
      const pos = orientation === 'horizontal' ? e.clientX : e.clientY;
      const next = (pos - rectRef.current.start) / rectRef.current.size;
      commitRatio(next, false);
    },
    [orientation, commitRatio],
  );

  const endDrag = useCallback(() => {
    if (!rectRef.current) return;
    rectRef.current = null;
    setDragging(false);
    commitRatio(ratioRef.current, true);
  }, [commitRatio]);

  const handleDoubleClick = useCallback(() => {
    commitRatio(safeDefault, true);
  }, [commitRatio, safeDefault]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 0.1 : 0.04;
      const decKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
      const incKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';

      if (e.key === decKey) {
        e.preventDefault();
        commitRatio(ratioRef.current - step, true);
      } else if (e.key === incKey) {
        e.preventDefault();
        commitRatio(ratioRef.current + step, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        commitRatio(safeMin, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        commitRatio(safeMax, true);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        commitRatio(safeDefault, true);
      }
    },
    [orientation, commitRatio, safeMin, safeMax, safeDefault],
  );

  const mergedStyle: CSSProperties = {
    '--mason-split-ratio': `${(ratioRef.current * 100).toFixed(2)}%`,
    ...(height !== undefined
      ? { height: typeof height === 'number' ? `${height}px` : height }
      : null),
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={setRootRef}
      data-slot="split-pane"
      data-orientation={orientation}
      data-dragging={dragging ? '' : undefined}
      data-mason-depth={framed ? 'raised' : 'flush'}
      className={cn(
        'mason-split relative flex w-full min-w-0 min-h-[120px] overflow-hidden [contain:layout_style]',
        orientation === 'horizontal'
          ? 'mason-split--horizontal flex-row'
          : 'mason-split--vertical flex-col',
        framed && 'mason-split--framed rounded-[16px] mason-extruded',
        dragging &&
          (orientation === 'horizontal'
            ? 'is-dragging select-none cursor-col-resize'
            : 'is-dragging select-none cursor-row-resize'),
        classNames?.root,
        className,
      )}
      style={mergedStyle}
    >
      <div
        data-slot="primary"
        className={slotClass(
          'mason-split-pane mason-split-primary min-w-0 min-h-0 overflow-auto',
          classNames,
          'primary',
        )}
      >
        {primary}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-label={resolvedHandleLabel}
        aria-orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
        aria-valuemin={Math.round(safeMin * 100)}
        aria-valuemax={Math.round(safeMax * 100)}
        aria-valuenow={Math.round(ratio * 100)}
        data-slot="handle"
        className={slotClass(
          'mason-split-handle relative flex items-center justify-center shrink-0 touch-none outline-none bg-[var(--mason-sheet-footer-bg,transparent)]',
          classNames,
          'handle',
        )}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
      >
        <span
          data-slot="grip"
          className={slotClass(
            'mason-split-grip block rounded-full bg-mason-muted opacity-[0.42]',
            classNames,
            'grip',
          )}
          aria-hidden="true"
        />
      </div>

      <div
        data-slot="secondary"
        className={slotClass(
          'mason-split-pane mason-split-secondary min-w-0 min-h-0 overflow-auto flex-1',
          classNames,
          'secondary',
        )}
      >
        {secondary}
      </div>
    </div>
  );
});
