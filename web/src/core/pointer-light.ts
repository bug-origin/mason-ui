import { useCallback, useEffect, useRef, type RefObject } from 'react';

export type MasonLightRestEdge = 'top' | 'bottom';

interface TrackedControl {
  el: HTMLElement;
  directional: boolean;
  restTheta: number;
  hovered: boolean;
  suppressed: boolean;
  focused: boolean;
  forcedActive: boolean;
  settling: boolean;
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  currentTheta: number;
  targetTheta: number;
  initialized: boolean;
  rectLeft: number;
  rectTop: number;
  rectWidth: number;
  rectHeight: number;
  rectDirty: boolean;
  writtenX: string;
  writtenY: string;
  writtenLx: string;
  writtenLy: string;
  writtenAngle: string;
}

const REST_TOP_THETA = -Math.PI / 2; // Overhead lit edge (lx = 0, ly = -1, cssAngle = 180deg)
const REST_BOTTOM_THETA = Math.PI / 2; // Carved lower catch-light edge (lx = 0, ly = +1, cssAngle = 0deg)
/** Cap nested simultaneously hovered repaint layers (innermost control + its direct container). */
const MAX_NESTED_HOVER_LAYERS = 2;

const tracked = new Set<TrackedControl>();
let listening = false;
let rafId: number | null = null;
let lastTickMs = 0;
let lastPointerX: number | null = null;
let lastPointerY: number | null = null;

// Cached prefers-reduced-motion MediaQueryList (0 allocations per pointermove)
let reducedMotionMql: MediaQueryList | null = null;
let reducedMotionCached = false;
let reducedMotionBound = false;

function handleReducedMotionChange(event: MediaQueryListEvent) {
  reducedMotionCached = event.matches;
  if (reducedMotionCached) {
    for (const item of tracked) {
      item.settling = false;
      item.currentTheta = item.restTheta;
      item.targetTheta = item.restTheta;
      clearDirectionalVars(item);
    }
    if (rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTickMs = 0;
  }
}

function ensureReducedMotionWatch() {
  if (reducedMotionBound || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return;
  }
  reducedMotionBound = true;
  reducedMotionMql = window.matchMedia('(prefers-reduced-motion: reduce)');
  reducedMotionCached = reducedMotionMql.matches;
  if (typeof reducedMotionMql.addEventListener === 'function') {
    reducedMotionMql.addEventListener('change', handleReducedMotionChange);
  }
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  ensureReducedMotionWatch();
  return reducedMotionCached;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function wrapAngle(rad: number): number {
  let a = (rad + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

function shortestAngleDelta(from: number, to: number): number {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function isPointerTracking(item: TrackedControl): boolean {
  return item.forcedActive || (item.hovered && !item.suppressed);
}

function syncLightAttribute(item: TrackedControl) {
  if (item.focused || item.forcedActive) {
    item.el.setAttribute('data-mason-light', 'focus');
  } else if (item.hovered && !item.suppressed) {
    item.el.setAttribute('data-mason-light', 'hover');
  } else {
    item.el.removeAttribute('data-mason-light');
  }
}

function domNestingDepth(el: HTMLElement): number {
  let depth = 0;
  let cur: Node | null = el.parentNode;
  while (cur) {
    depth += 1;
    cur = cur.parentNode;
  }
  return depth;
}

/**
 * Nested hover arbitration: when multiple ancestor-descendant tracked elements are hovered
 * simultaneously (e.g. StoneCard -> Panel -> AvatarGroup -> Avatar), keep only the deepest
 * MAX_NESTED_HOVER_LAYERS actively tracking and settle outer ancestors to rest.
 */
function arbitrateNestedHover() {
  const hoveredItems: TrackedControl[] = [];
  for (const item of tracked) {
    if (!item.el.isConnected) {
      tracked.delete(item);
      continue;
    }
    if (item.hovered && !item.forcedActive) {
      hoveredItems.push(item);
    } else if (item.suppressed) {
      item.suppressed = false;
      syncLightAttribute(item);
    }
  }

  if (hoveredItems.length <= MAX_NESTED_HOVER_LAYERS) {
    for (const item of hoveredItems) {
      if (item.suppressed) {
        item.suppressed = false;
        item.rectDirty = true;
        syncLightAttribute(item);
      }
    }
    return;
  }

  hoveredItems.sort((a, b) => domNestingDepth(b.el) - domNestingDepth(a.el));
  const activeSet = new Set<TrackedControl>();
  for (const candidate of hoveredItems) {
    if (activeSet.size < MAX_NESTED_HOVER_LAYERS) {
      activeSet.add(candidate);
      continue;
    }
    // Only suppress if it actually wraps an already-active deeper descendant
    let isAncestorOfActive = false;
    for (const deeper of activeSet) {
      if (candidate.el.contains(deeper.el)) {
        isAncestorOfActive = true;
        break;
      }
    }
    if (!isAncestorOfActive) {
      activeSet.add(candidate);
    }
  }

  for (const item of hoveredItems) {
    const shouldSuppress = !activeSet.has(item);
    if (item.suppressed !== shouldSuppress) {
      item.suppressed = shouldSuppress;
      syncLightAttribute(item);
      if (shouldSuppress && item.directional && !isReducedMotion()) {
        if (Math.abs(shortestAngleDelta(item.currentTheta, item.restTheta)) > 0.003) {
          item.targetTheta = item.restTheta;
          item.settling = true;
          scheduleTick();
        } else {
          item.currentTheta = item.restTheta;
          item.settling = false;
          clearDirectionalVars(item);
        }
      } else if (!shouldSuppress) {
        item.rectDirty = true;
        item.settling = false;
      }
    }
  }
}

function writeLightVars(item: TrackedControl) {
  const xStr = `${item.currentX.toFixed(1)}px`;
  const yStr = `${item.currentY.toFixed(1)}px`;
  if (xStr !== item.writtenX) {
    item.writtenX = xStr;
    item.el.style.setProperty('--mason-light-x', xStr);
  }
  if (yStr !== item.writtenY) {
    item.writtenY = yStr;
    item.el.style.setProperty('--mason-light-y', yStr);
  }
}

function writeDirectionalVars(item: TrackedControl) {
  const lx = Math.cos(item.currentTheta);
  const ly = Math.sin(item.currentTheta);
  const lxStr = lx.toFixed(3);
  const lyStr = ly.toFixed(3);
  // Aspect-correct CSS gradient angle so wide controls (e.g. 330x38 Input/Select/Slider)
  // sweep their bevel light smoothly along the full top/bottom edges instead of collapsing to end-caps
  const w = item.rectWidth > 0 ? item.rectWidth : 1;
  const h = item.rectHeight > 0 ? item.rectHeight : 1;
  const angleDeg = (Math.atan2(-lx * h, ly * w) * 180) / Math.PI;
  const angleStr = `${angleDeg.toFixed(1)}deg`;
  if (lxStr !== item.writtenLx) {
    item.writtenLx = lxStr;
    item.el.style.setProperty('--mason-lx', lxStr);
  }
  if (lyStr !== item.writtenLy) {
    item.writtenLy = lyStr;
    item.el.style.setProperty('--mason-ly', lyStr);
  }
  if (angleStr !== item.writtenAngle) {
    item.writtenAngle = angleStr;
    item.el.style.setProperty('--mason-light-angle', angleStr);
  }
}

function clearDirectionalVars(item: TrackedControl) {
  item.el.style.removeProperty('--mason-lx');
  item.el.style.removeProperty('--mason-ly');
  item.el.style.removeProperty('--mason-light-angle');
  item.writtenLx = '';
  item.writtenLy = '';
  item.writtenAngle = '';
}

function refreshRect(item: TrackedControl): boolean {
  if (item.rectDirty || item.rectWidth <= 0 || item.rectHeight <= 0) {
    const rect = item.el.getBoundingClientRect();
    item.rectLeft = rect.left;
    item.rectTop = rect.top;
    item.rectWidth = rect.width;
    item.rectHeight = rect.height;
    item.rectDirty = false;
  }
  return item.rectWidth > 0 && item.rectHeight > 0;
}

function markActiveRectsDirty() {
  for (const item of tracked) {
    if (isPointerTracking(item) || item.settling) {
      item.rectDirty = true;
    }
  }
}

function handleVisibilityChange() {
  if (typeof document === 'undefined') return;
  if (document.hidden) {
    if (rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTickMs = 0;
    return;
  }
  for (const item of tracked) {
    if (isPointerTracking(item) || item.settling) {
      scheduleTick();
      break;
    }
  }
}

function computeTarget(item: TrackedControl, clientX: number, clientY: number) {
  if (!refreshRect(item)) return false;
  // Clamp onto cached perimeter box: zero layout reads on pointermove
  item.targetX = clamp(clientX - item.rectLeft, 0, item.rectWidth);
  item.targetY = clamp(clientY - item.rectTop, 0, item.rectHeight);
  if (!item.initialized) {
    item.currentX = item.rectWidth * 0.5;
    item.currentY = item.restTheta === REST_BOTTOM_THETA ? item.rectHeight : 0;
    item.initialized = true;
  }
  if (item.directional) {
    const cx = item.rectLeft + item.rectWidth * 0.5;
    const cy = item.rectTop + item.rectHeight * 0.5;
    const rx = (clientX - cx) / Math.max(16, item.rectWidth * 0.5);
    const ry = (clientY - cy) / Math.max(12, item.rectHeight * 0.5);
    // On wide horizontal bars (e.g. Input / Select / Slider / SegmentedControl), add a gentle
    // midline-tapered bias toward the rest lip so horizontal midline sweeps glide smoothly along
    // the long bevel while upper/lower mouse positions faithfully follow the real-time pointer.
    const aspect = item.rectWidth / Math.max(1, item.rectHeight);
    const restSign = item.restTheta > 0 ? 1 : -1;
    const wideBase = aspect > 2.6 ? clamp((aspect - 2.6) * 0.08, 0, 0.24) : 0;
    const wideBias = wideBase * Math.max(0, 1 - Math.abs(ry) * 1.4);
    const biasedRy = ry + restSign * wideBias;
    // Tiny center deadzone avoids erratic angle spin at exact geometric center
    if (Math.hypot(rx, biasedRy) > 0.08) {
      item.targetTheta = Math.atan2(biasedRy, rx);
    }
    item.settling = false;
  }
  return true;
}

function tick(now: number) {
  rafId = null;
  if (typeof document !== 'undefined' && document.hidden) {
    lastTickMs = 0;
    return;
  }
  const dt = lastTickMs > 0 ? Math.min(0.04, Math.max(0.001, (now - lastTickMs) * 0.001)) : 1 / 120;
  lastTickMs = now;
  // Zero-inertia real-time directional viscous flow:
  // - Flow direction (`Math.sign(dTheta)`) follows the pointer direction in real time on every frame
  //   (zero startup dead-time, zero momentum drift in the old direction when reversing, zero overshoot).
  // - Angular speed smoothly saturates via `tanh` so the light glides slowly and calmly across the bevel
  //   (~103 deg/s follow, ~74 deg/s return) and eases gently into rest without snapping.
  const posAlpha = 1 - Math.exp(-2.4 * dt);
  let needsMore = false;

  for (const item of tracked) {
    if (!item.el.isConnected) {
      tracked.delete(item);
      continue;
    }
    const tracking = isPointerTracking(item);

    if (!item.directional && tracking && item.initialized) {
      const dx = item.targetX - item.currentX;
      const dy = item.targetY - item.currentY;
      if (Math.abs(dx) < 0.3 && Math.abs(dy) < 0.3) {
        item.currentX = item.targetX;
        item.currentY = item.targetY;
      } else {
        item.currentX += dx * posAlpha;
        item.currentY += dy * posAlpha;
        needsMore = true;
      }
      writeLightVars(item);
    }

    if (item.directional && (tracking || item.settling)) {
      const dTheta = shortestAngleDelta(item.currentTheta, item.targetTheta);
      const absD = Math.abs(dTheta);
      if (absD < 0.003) {
        item.currentTheta = item.targetTheta;
        if (!tracking) {
          item.settling = false;
          clearDirectionalVars(item);
          continue;
        }
      } else {
        const k = tracking ? 2.4 : 1.65;
        const maxSpeed = tracking ? 1.8 : 1.3;
        const speed = maxSpeed * Math.tanh((k * absD) / maxSpeed);
        const stepMag = Math.min(absD, speed * dt);
        item.currentTheta = wrapAngle(item.currentTheta + Math.sign(dTheta) * stepMag);
        needsMore = true;
      }
      writeDirectionalVars(item);
    }
  }

  if (needsMore && typeof window !== 'undefined') {
    rafId = window.requestAnimationFrame(tick);
  } else {
    lastTickMs = 0;
  }
}

function scheduleTick() {
  if (rafId !== null || typeof window === 'undefined') return;
  if (typeof document !== 'undefined' && document.hidden) return;
  rafId = window.requestAnimationFrame(tick);
}

function handleGlobalPointerMove(e: PointerEvent) {
  if (e.pointerType === 'touch') return;
  lastPointerX = e.clientX;
  lastPointerY = e.clientY;

  if (isReducedMotion()) return;

  let anyTracking = false;
  for (const item of tracked) {
    if (!item.el.isConnected) {
      tracked.delete(item);
      continue;
    }
    if (!isPointerTracking(item)) continue;
    if (computeTarget(item, e.clientX, e.clientY)) {
      anyTracking = true;
    }
  }
  if (anyTracking) scheduleTick();
}

function syncGlobalListener() {
  if (typeof window === 'undefined') return;
  let anyTracking = false;
  let anySettling = false;
  for (const item of tracked) {
    if (!item.el.isConnected) {
      tracked.delete(item);
      continue;
    }
    if (isPointerTracking(item)) {
      anyTracking = true;
      break;
    }
    if (item.settling) {
      anySettling = true;
    }
  }

  if (anyTracking && !listening) {
    window.addEventListener('pointermove', handleGlobalPointerMove, { passive: true });
    window.addEventListener('scroll', markActiveRectsDirty, { passive: true, capture: true });
    window.addEventListener('resize', markActiveRectsDirty, { passive: true });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    listening = true;
  } else if (!anyTracking && listening) {
    window.removeEventListener('pointermove', handleGlobalPointerMove);
    window.removeEventListener('scroll', markActiveRectsDirty, true);
    window.removeEventListener('resize', markActiveRectsDirty);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    listening = false;
    if (!anySettling) {
      lastTickMs = 0;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  }
}

export interface PointerLightMetrics {
  trackedCount: number;
  activeCount: number;
  suppressedCount: number;
  listening: boolean;
  reducedMotion: boolean;
}

export function getPointerLightMetrics(): PointerLightMetrics {
  let activeCount = 0;
  let suppressedCount = 0;
  for (const item of tracked) {
    if (isPointerTracking(item)) activeCount += 1;
    if (item.suppressed) suppressedCount += 1;
  }
  return {
    trackedCount: tracked.size,
    activeCount,
    suppressedCount,
    listening,
    reducedMotion: isReducedMotion(),
  };
}

export interface AttachCarvedPointerLightOptions {
  /** Keep directional bevel light tracking active (e.g. while a Select popover is open). */
  active?: boolean;
  /** Optional outer element (e.g. Switch/Checkbox/Radio `<label>`) that activates hover tracking for the inner stone rim. */
  triggerEl?: HTMLElement | null;
  /** Whether keyboard/pointer focus inside the control updates `data-mason-light="focus"` (default `true`). */
  trackFocus?: boolean;
  /**
   * Orbit a constant-magnitude unit 3D light direction (`--mason-lx`, `--mason-ly`, `--mason-light-angle`)
   * slowly along the shortest bevel arc toward the pointer (default `true` across all Mason UI controls),
   * flowing smoothly back to `restEdge` on leave.
   */
  directional?: boolean;
  /**
   * Natural resting edge of the lit bevel:
   * - `'top'` (`180deg`, overhead light on upper lip) for raised/extruded convex elements.
   * - `'bottom'` (`0deg`, overhead light caught on lower carved lip) for recessed concave wells.
   * Auto-detected from `data-mason-depth="carved"` when omitted.
   */
  restEdge?: MasonLightRestEdge;
}

export interface AttachedPointerLightHandle {
  entry: TrackedControl;
  setActive: (active: boolean) => void;
  detach: () => void;
}

/**
 * Low-level DOM binder for Mason's 120fps slow-flowing studio light.
 * Supports portals, `AnimatePresence`, and conditionally mounted overlays cleanly.
 */
export function attachCarvedPointerLight(
  el: HTMLElement,
  options: AttachCarvedPointerLightOptions = {},
): AttachedPointerLightHandle {
  const {
    active = false,
    triggerEl,
    trackFocus = true,
    directional = true,
    restEdge,
  } = options;
  const listenerEl: HTMLElement = triggerEl ?? el;
  const resolvedRestEdge: MasonLightRestEdge =
    restEdge ?? (el.getAttribute('data-mason-depth') === 'carved' ? 'bottom' : 'top');
  const restTheta = resolvedRestEdge === 'bottom' ? REST_BOTTOM_THETA : REST_TOP_THETA;

  const entry: TrackedControl = {
    el,
    directional,
    restTheta,
    hovered: false,
    suppressed: false,
    focused: false,
    forcedActive: active,
    settling: false,
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
    currentTheta: restTheta,
    targetTheta: restTheta,
    initialized: false,
    rectLeft: 0,
    rectTop: 0,
    rectWidth: 0,
    rectHeight: 0,
    rectDirty: true,
    writtenX: '',
    writtenY: '',
    writtenLx: '',
    writtenLy: '',
    writtenAngle: '',
  };
  tracked.add(entry);

  const isElementDisabled = () =>
    el.matches(':disabled, [data-disabled]') ||
    listenerEl.matches(':disabled, [data-disabled]');

  const activateWithPointer = (clientX?: number, clientY?: number) => {
    entry.rectDirty = true;
    entry.settling = false;
    syncLightAttribute(entry);
    syncGlobalListener();
    if (isReducedMotion()) return;
    const px = clientX ?? lastPointerX;
    const py = clientY ?? lastPointerY;
    if (px !== null && py !== null) {
      if (computeTarget(entry, px, py)) {
        scheduleTick();
      }
    }
  };

  const startDirectionalSettle = () => {
    if (!entry.directional || isReducedMotion()) return;
    if (Math.abs(shortestAngleDelta(entry.currentTheta, entry.restTheta)) > 0.003) {
      entry.targetTheta = entry.restTheta;
      entry.settling = true;
      scheduleTick();
    } else {
      entry.currentTheta = entry.restTheta;
      entry.settling = false;
      clearDirectionalVars(entry);
    }
  };

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (isElementDisabled()) return;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    entry.hovered = true;
    arbitrateNestedHover();
    if (isPointerTracking(entry)) {
      activateWithPointer(e.clientX, e.clientY);
    } else {
      syncGlobalListener();
    }
  };

  // Handles overlays/cards that mount directly underneath an already-positioned cursor
  const onPointerMoveLocal = (e: PointerEvent) => {
    if (entry.hovered || e.pointerType === 'touch') return;
    if (isElementDisabled()) return;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    entry.hovered = true;
    arbitrateNestedHover();
    if (isPointerTracking(entry)) {
      activateWithPointer(e.clientX, e.clientY);
    } else {
      syncGlobalListener();
    }
  };

  const onPointerLeave = () => {
    entry.hovered = false;
    entry.suppressed = false;
    syncLightAttribute(entry);
    arbitrateNestedHover();
    if (!isPointerTracking(entry)) {
      startDirectionalSettle();
    }
    syncGlobalListener();
  };

  const onAnimationEnd = () => {
    entry.rectDirty = true;
  };

  const onFocusIn = () => {
    if (!trackFocus || isElementDisabled()) return;
    entry.focused = true;
    syncLightAttribute(entry);
  };

  const onFocusOut = (e: FocusEvent) => {
    if (!trackFocus) return;
    const next = e.relatedTarget as Node | null;
    if (next && listenerEl.contains(next)) return;
    entry.focused = false;
    syncLightAttribute(entry);
    if (!isPointerTracking(entry)) {
      startDirectionalSettle();
    }
    syncGlobalListener();
  };

  if (active) {
    activateWithPointer();
  }

  listenerEl.addEventListener('pointerenter', onPointerEnter, { passive: true });
  listenerEl.addEventListener('pointermove', onPointerMoveLocal, { passive: true });
  listenerEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
  el.addEventListener('animationend', onAnimationEnd, { passive: true });
  if (trackFocus) {
    listenerEl.addEventListener('focusin', onFocusIn);
    listenerEl.addEventListener('focusout', onFocusOut);
  }

  const setActive = (nextActive: boolean) => {
    entry.forcedActive = nextActive;
    entry.rectDirty = true;
    syncLightAttribute(entry);
    syncGlobalListener();
    if (entry.forcedActive && !isReducedMotion() && lastPointerX !== null && lastPointerY !== null) {
      if (computeTarget(entry, lastPointerX, lastPointerY)) {
        scheduleTick();
      }
    } else if (!isPointerTracking(entry) && entry.directional && !isReducedMotion()) {
      if (Math.abs(shortestAngleDelta(entry.currentTheta, entry.restTheta)) > 0.0025) {
        entry.targetTheta = entry.restTheta;
        entry.settling = true;
        scheduleTick();
      }
    }
  };

  const detach = () => {
    listenerEl.removeEventListener('pointerenter', onPointerEnter);
    listenerEl.removeEventListener('pointermove', onPointerMoveLocal);
    listenerEl.removeEventListener('pointerleave', onPointerLeave);
    el.removeEventListener('animationend', onAnimationEnd);
    if (trackFocus) {
      listenerEl.removeEventListener('focusin', onFocusIn);
      listenerEl.removeEventListener('focusout', onFocusOut);
    }
    el.removeAttribute('data-mason-light');
    clearDirectionalVars(entry);
    tracked.delete(entry);
    arbitrateNestedHover();
    syncGlobalListener();
  };

  return { entry, setActive, detach };
}

export interface UseCarvedPointerLightOptions {
  /** Keep directional bevel light tracking active (e.g. while a Select popover is open). */
  active?: boolean;
  /** Disable pointer light tracking (e.g. when control is disabled). */
  disabled?: boolean;
  /** Optional outer element (e.g. Switch/Checkbox/Radio `<label>`) that activates hover tracking for the inner stone rim. */
  triggerRef?: RefObject<HTMLElement | null>;
  /** Whether keyboard/pointer focus inside the control updates `data-mason-light="focus"` (default `true`). */
  trackFocus?: boolean;
  /**
   * Orbit a constant-magnitude unit 3D light direction (`--mason-lx`, `--mason-ly`, `--mason-light-angle`)
   * slowly along the shortest bevel arc toward the pointer (default `true` across all Mason UI controls),
   * flowing smoothly back to `restEdge` on leave.
   */
  directional?: boolean;
  /**
   * Natural resting edge of the lit bevel:
   * - `'top'` (`180deg`, overhead light on upper lip) for raised/extruded convex elements.
   * - `'bottom'` (`0deg`, overhead light caught on lower carved lip) for recessed concave wells.
   * Auto-detected from `data-mason-depth="carved"` when omitted.
   */
  restEdge?: MasonLightRestEdge;
}

/**
 * Zero-rerender, zero-layout-thrash slow-flowing studio light tracker for all extruded & carved stone controls
 * (`Button`, `HoldButton`, `ThemeToggle`, `Alert`, `Input`, `TextArea`, `Select`, `NumberField`, `Slider`,
 * `Switch`, `Checkbox`, `Radio`, `SegmentedControl`, `Tabs`).
 *
 * - Caches element rects between scroll/resize (0 `getBoundingClientRect()` on pointermove).
 * - Uses non-inheriting `@property` custom properties (`inherits: false`) so style recalc stays strictly local.
 * - Uses `dt`-independent viscous exponential flow so hover, follow, and leave transitions flow smoothly
 *   at identical physical speeds across 60Hz, 120Hz, and 240Hz displays.
 */
export function useCarvedPointerLight<T extends HTMLElement>(
  options: UseCarvedPointerLightOptions = {},
): RefObject<T | null> {
  const {
    active = false,
    disabled = false,
    triggerRef,
    trackFocus = true,
    directional = true,
    restEdge,
  } = options;
  const ref = useRef<T | null>(null);
  const handleRef = useRef<AttachedPointerLightHandle | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    const handle = attachCarvedPointerLight(el, {
      active,
      triggerEl: triggerRef?.current ?? undefined,
      trackFocus,
      directional,
      restEdge,
    });
    handleRef.current = handle;
    return () => {
      handle.detach();
      handleRef.current = null;
    };
  }, [disabled, triggerRef, trackFocus, directional, restEdge]);

  // React to dynamic `active` prop (e.g. Select popover) without re-binding listeners
  useEffect(() => {
    handleRef.current?.setActive(active && !disabled);
  }, [active, disabled]);

  return ref;
}

/**
 * Callback-ref variant of `useCarvedPointerLight` that automatically attaches and detaches
 * whenever a DOM element mounts or remounts (ideal for portaled `Popover`, `Dialog`, `Drawer`,
 * `Toast`, `AnimatePresence`, and cards with merged refs).
 */
export function useCarvedPointerLightRef<T extends HTMLElement>(
  options: Omit<UseCarvedPointerLightOptions, 'triggerRef'> = {},
): (node: T | null) => void {
  const {
    active = false,
    disabled = false,
    trackFocus = false,
    directional = true,
    restEdge = 'top',
  } = options;
  const nodeRef = useRef<T | null>(null);
  const handleRef = useRef<AttachedPointerLightHandle | null>(null);
  const optionsRef = useRef({ active, disabled, trackFocus, directional, restEdge });
  optionsRef.current = { active, disabled, trackFocus, directional, restEdge };

  const bind = useCallback((el: T | null) => {
    if (handleRef.current) {
      handleRef.current.detach();
      handleRef.current = null;
    }
    const opts = optionsRef.current;
    if (!el || opts.disabled) return;
    handleRef.current = attachCarvedPointerLight(el, {
      active: opts.active,
      trackFocus: opts.trackFocus,
      directional: opts.directional,
      restEdge: opts.restEdge,
    });
  }, []);

  const callbackRef = useCallback(
    (node: T | null) => {
      if (node === nodeRef.current) return;
      nodeRef.current = node;
      bind(node);
    },
    [bind],
  );

  useEffect(() => {
    if (nodeRef.current) {
      bind(nodeRef.current);
    }
    return () => {
      if (handleRef.current) {
        handleRef.current.detach();
        handleRef.current = null;
      }
    };
  }, [disabled, trackFocus, directional, restEdge, bind]);

  useEffect(() => {
    handleRef.current?.setActive(active && !disabled);
  }, [active, disabled]);

  return callbackRef;
}
