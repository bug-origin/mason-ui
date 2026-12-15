import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { StoneShaderSurface, type StoneLightSource } from './StoneShaderSurface';
import { useReducedMotionPreference } from '../motion';
import {
  cn,
  createVariants,
  isLightStoneFinish,
  MasonSurfaceProvider,
  mergeRefs,
  slotClass,
  useCarvedPointerLightRef,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';

export { isLightStoneFinish, type MasonStoneFinish };

export type MasonSurfaceVariant =
  | 'plate'
  | 'well'
  | 'slab'
  | 'stone'
  | 'elevated'
  | 'subtle';

export type MasonRadius = 'sm' | 'md' | 'lg' | 'panel';
export type MasonPadding = 'none' | 'sm' | 'md' | 'lg';

export const surfaceVariants = createVariants({
  base: 'mason-surface relative text-mason-body',
  variants: {
    variant: {
      plate: 'mason-surface--plate mason-depth-morph',
      well: 'mason-surface--well mason-depth-morph mason-is-carved',
      slab: 'mason-surface--slab mason-obsidian-slab',
      stone: 'mason-surface--stone',
      elevated: 'mason-surface--elevated mason-sheet',
      subtle: 'mason-surface--subtle bg-mason-well-soft border border-mason-border',
    },
    radius: {
      sm: 'mason-radius--sm rounded-mason-sm',
      md: 'mason-radius--md rounded-mason-md',
      lg: 'mason-radius--lg rounded-mason-lg',
      panel: 'mason-radius--panel rounded-mason-panel',
    },
    padding: {
      none: 'mason-pad--none p-0',
      sm: 'mason-pad--sm px-3 py-2.5',
      md: 'mason-pad--md px-[18px] py-4',
      lg: 'mason-pad--lg px-6 py-[22px]',
    },
    interactive: {
      true: 'mason-surface--interactive cursor-pointer',
      false: '',
    },
    selected: {
      true: 'mason-surface--selected mason-selected-surface',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'plate',
    radius: 'md',
    padding: 'md',
    interactive: false,
    selected: false,
  },
});

const SURFACE_DEPTH_MAP: Record<MasonSurfaceVariant, 'carved' | 'flush' | 'raised' | 'float'> = {
  well: 'carved',
  subtle: 'flush',
  plate: 'raised',
  slab: 'raised',
  elevated: 'float',
  stone: 'float',
};

export interface SurfaceProps<T extends ElementType = 'div'> {
  as?: T;
  variant?: MasonSurfaceVariant;
  radius?: MasonRadius;
  padding?: MasonPadding;
  interactive?: boolean;
  selected?: boolean;
  className?: string;
  children?: ReactNode;
}

function SurfaceInner<T extends ElementType = 'div'>(
  {
    as,
    variant = 'plate',
    radius = 'md',
    padding = 'md',
    interactive = false,
    selected = false,
    className,
    children,
    ...props
  }: SurfaceProps<T> & Omit<ComponentPropsWithoutRef<T>, keyof SurfaceProps<T>>,
  ref: Ref<HTMLElement>,
) {
  const Component = (as ?? 'div') as ElementType;
  const surfaceLightRef = useCarvedPointerLightRef<HTMLElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: variant === 'subtle',
  });
  const classes = surfaceVariants({
    variant,
    radius,
    padding,
    interactive,
    selected,
    className,
  });

  return (
    <Component
      ref={mergeRefs(surfaceLightRef, ref)}
      data-slot="surface"
      data-variant={variant}
      data-mason-depth={SURFACE_DEPTH_MAP[variant]}
      className={classes}
      {...props}
    >
      {children}
    </Component>
  );
}

export const Surface = forwardRef(SurfaceInner) as <T extends ElementType = 'div'>(
  props: SurfaceProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof SurfaceProps<T>> & { ref?: Ref<HTMLElement> },
) => ReactElement;

export const ObsidianSlab = forwardRef<
  HTMLDivElement,
  Omit<SurfaceProps<'div'>, 'variant'> & ComponentPropsWithoutRef<'div'>
>(function ObsidianSlab({ className, radius = 'md', padding = 'md', ...props }, ref) {
  return (
    <Surface
      ref={ref}
      variant="slab"
      radius={radius}
      padding={padding}
      className={cn('mason-obsidian-slab', className)}
      {...props}
    />
  );
});

export const CoveWell = forwardRef<
  HTMLDivElement,
  Omit<SurfaceProps<'div'>, 'variant'> & ComponentPropsWithoutRef<'div'>
>(function CoveWell({ className, radius = 'md', padding = 'sm', ...props }, ref) {
  return (
    <Surface
      ref={ref}
      variant="well"
      radius={radius}
      padding={padding}
      className={cn('mason-cove-well', className)}
      {...props}
    />
  );
});

export type StoneCardSlot = 'root' | 'header' | 'heading' | 'led' | 'title' | 'body' | 'footer';

export interface StoneCardProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  title?: ReactNode;
  beacon?: boolean;
  /** Curated architectural stone finish preset. Defaults to `'basalt'` (精磨黑石). */
  stone?: MasonStoneFinish;
  /** Render live WebGL PBR normal-mapped volcanic stone surface beneath the card UI. */
  shader?: boolean;
  /** Slowly drift the overhead studio softbox on live shader cards (set false on inactive slides to save GPU). */
  ambientDrift?: boolean;
  /** Track pointer position to drive real-time specular chamfer rim & PBR studio light. */
  interactiveLight?: boolean;
  /** Heavy-stone damped 3D gimbal tilt (±2.2°) responding to pointer weight. */
  tilt?: boolean;
  /** External override for normalized light coordinates [0..1] (e.g. synchronized gallery spotlight). */
  lightOrigin?: { x: number; y: number };
  /** 0..1 mineral micro-pore grain intensity (forwarded to PBR shader). */
  grain?: number;
  /** 0..1 volcanic cloud mottling intensity (forwarded to PBR shader). */
  mottle?: number;
  headerActions?: ReactNode;
  footer?: ReactNode;
  classNames?: SlotClassNames<StoneCardSlot>;
}

const HEAVY_STONE_SPRING = { stiffness: 120, damping: 24, mass: 1.35 };

/**
 * Architectural carved stone hardware panel.
 * Propagates active stone finish & theme polarity through `MasonSurfaceProvider`
 * so all nested inputs, menus, popovers, and dialogs harmonize automatically.
 */
export const StoneCard = forwardRef<HTMLElement, StoneCardProps>(function StoneCard(
  {
    title,
    beacon = true,
    stone = 'basalt',
    shader = false,
    ambientDrift = true,
    interactiveLight = false,
    tilt = false,
    lightOrigin,
    grain = 0.34,
    mottle = 0.36,
    headerActions,
    footer,
    className,
    classNames,
    style,
    children,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const cardRef = useRef<HTMLElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  const reducedMotion = useReducedMotionPreference();

  const lightSourceRef = useRef<StoneLightSource>({
    x: lightOrigin?.x ?? 0.5,
    y: lightOrigin?.y ?? 0.16,
    active: false,
  });

  const rimPosRef = useRef({
    cx: lightOrigin?.x ?? 0.5,
    cy: lightOrigin?.y ?? 0.16,
    tx: lightOrigin?.x ?? 0.5,
    ty: lightOrigin?.y ?? 0.16,
    active: false,
    raf: 0,
    lastMs: 0,
  });

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const smoothX = useSpring(normX, HEAVY_STONE_SPRING);
  const smoothY = useSpring(normY, HEAVY_STONE_SPRING);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [2.2, -2.2]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-2.4, 2.4]);
  const tiltTransform = useTransform(
    [rotateX, rotateY],
    ([rx, ry]: number[]) =>
      `perspective(1100px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`,
  );

  // Invalidate cached card bounds only on resize/scroll (zero layout reads during pointermove)
  useEffect(() => {
    if (!interactiveLight && !tilt) return;
    const clearRect = () => {
      rectRef.current = null;
    };
    window.addEventListener('resize', clearRect, { passive: true });
    window.addEventListener('scroll', clearRect, { passive: true, capture: true });
    return () => {
      window.removeEventListener('resize', clearRect);
      window.removeEventListener('scroll', clearRect, true);
    };
  }, [interactiveLight, tilt]);

  // Zero-inertia real-time directional viscous glide for card rim light (sleeps when settled)
  const scheduleRimGlide = useCallback(() => {
    if (!interactiveLight || typeof window === 'undefined') return;
    const state = rimPosRef.current;
    if (state.raf) return;
    const step = (now: number) => {
      state.raf = 0;
      const el = rimRef.current;
      const rect = rectRef.current;
      if (!el || !rect) {
        state.lastMs = 0;
        return;
      }
      const dt =
        state.lastMs > 0 ? Math.min(0.04, Math.max(0.001, (now - state.lastMs) * 0.001)) : 1 / 120;
      state.lastMs = now;
      const dx = state.tx - state.cx;
      const dy = state.ty - state.cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.0005 || reducedMotion) {
        state.cx = state.tx;
        state.cy = state.ty;
        state.lastMs = 0;
      } else {
        const rate = state.active ? 2.1 : 1.4;
        const alpha = 1 - Math.exp(-rate * dt);
        state.cx += dx * alpha;
        state.cy += dy * alpha;
        state.raf = window.requestAnimationFrame(step);
      }
      const px = state.cx * rect.width;
      const py = state.cy * rect.height;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0px)`;
    };
    state.raf = window.requestAnimationFrame(step);
  }, [interactiveLight, reducedMotion]);

  useEffect(() => {
    const state = rimPosRef.current;
    return () => {
      if (state.raf) {
        window.cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    };
  }, []);

  const handlePointerEnter = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      onPointerEnter?.(e);
      if ((!interactiveLight && !tilt) || !cardRef.current) return;
      const r = cardRef.current.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        rectRef.current = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    },
    [interactiveLight, tilt, onPointerEnter],
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      onPointerMove?.(e);
      if ((!interactiveLight && !tilt) || !cardRef.current) return;
      let rect = rectRef.current;
      if (!rect) {
        const r = cardRef.current.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        rect = { left: r.left, top: r.top, width: r.width, height: r.height };
        rectRef.current = rect;
      }
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

      if (interactiveLight) {
        lightSourceRef.current.x = x;
        lightSourceRef.current.y = y;
        lightSourceRef.current.active = true;
        rimPosRef.current.tx = x;
        rimPosRef.current.ty = y;
        rimPosRef.current.active = true;
        scheduleRimGlide();
        if (rimRef.current) {
          rimRef.current.style.opacity = '1';
        }
      }
      if (tilt && !reducedMotion) {
        normX.set(x - 0.5);
        normY.set(y - 0.5);
      }
    },
    [interactiveLight, tilt, reducedMotion, scheduleRimGlide, normX, normY, onPointerMove],
  );

  const handlePointerLeave = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      onPointerLeave?.(e);
      if (interactiveLight) {
        const ox = lightOrigin?.x ?? 0.5;
        const oy = lightOrigin?.y ?? 0.16;
        lightSourceRef.current.x = ox;
        lightSourceRef.current.y = oy;
        lightSourceRef.current.active = false;
        rimPosRef.current.tx = ox;
        rimPosRef.current.ty = oy;
        rimPosRef.current.active = false;
        scheduleRimGlide();
        if (rimRef.current) {
          rimRef.current.style.opacity = '0';
        }
      }
      if (tilt) {
        normX.set(0);
        normY.set(0);
      }
    },
    [interactiveLight, tilt, lightOrigin, scheduleRimGlide, normX, normY, onPointerLeave],
  );

  const innerContent = (
    <MasonSurfaceProvider stone={stone} controlSize="lg">
      <section
        ref={mergeRefs(cardRef, ref)}
        data-slot="stone-card"
        data-mason-stone={stone}
        data-mason-depth="float"
        data-mason-shader={shader ? 'true' : undefined}
        className={cn(
          'mason-surface mason-surface--stone mason-radius--panel mason-pad--none mason-stone-card flex flex-col overflow-visible rounded-mason-panel p-0',
          classNames?.root,
          className,
        )}
        style={style}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        {...props}
      >
        {shader && (
          <StoneShaderSurface
            stone={stone}
            lightX={lightOrigin?.x ?? 0.5}
            lightY={lightOrigin?.y ?? 0.16}
            lightSourceRef={interactiveLight ? lightSourceRef : undefined}
            grain={grain}
            mottle={mottle}
            ambientDrift={ambientDrift}
          />
        )}
        {interactiveLight && (
          <div className="mason-stone-rim-clip" aria-hidden="true">
            <div ref={rimRef} className="mason-stone-rim-light" />
          </div>
        )}
        {(title || headerActions) && (
          <header
            data-slot="header"
            className={slotClass(
              'mason-stone-card-header flex items-center justify-between gap-3 px-[34px] pt-7 pb-3',
              classNames,
              'header',
            )}
          >
            <div
              data-slot="heading"
              className={slotClass(
                'mason-stone-card-heading inline-flex items-center gap-2.5',
                classNames,
                'heading',
              )}
            >
              {beacon && (
                <i
                  data-slot="led"
                  className={slotClass('mason-stone-led inline-block rounded-full shrink-0', classNames, 'led')}
                  aria-hidden="true"
                />
              )}
              {title && (
                <h3
                  data-slot="title"
                  className={slotClass(
                    'mason-stone-card-title m-0 font-mason-display text-[20px] font-semibold tracking-[-0.022em]',
                    classNames,
                    'title',
                  )}
                >
                  {title}
                </h3>
              )}
            </div>
            {headerActions}
          </header>
        )}
        <div
          data-slot="body"
          className={slotClass(
            'mason-stone-card-body px-[34px] pt-3.5 pb-7',
            classNames,
            'body',
          )}
        >
          {children}
        </div>
        {footer && (
          <footer
            data-slot="footer"
            className={slotClass(
              'mason-stone-card-footer flex items-center justify-end gap-3 mx-[34px] pt-5 pb-7',
              classNames,
              'footer',
            )}
          >
            {footer}
          </footer>
        )}
      </section>
    </MasonSurfaceProvider>
  );

  if (tilt && !reducedMotion) {
    return (
      <motion.div
        className="mason-stone-tilt-wrap"
        style={{ transform: tiltTransform } as unknown as CSSProperties}
      >
        {innerContent}
      </motion.div>
    );
  }

  return innerContent;
});
