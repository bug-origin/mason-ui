import { forwardRef, useId, type ReactElement, type ReactNode, type Ref } from 'react';
import { motion } from 'motion/react';
import { masonSpringPill, useReducedMotionPreference } from '../motion';
import { cn, slotClass, type SlotClassNames } from '../core/cn';
import type { MasonControlSize } from '../core/surface';

export type RailNavSlot = 'root' | 'item' | 'thumb' | 'icon' | 'label' | 'badge';

export interface RailNavItem<T extends string = string> {
  id: T;
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
}

export interface RailNavProps<T extends string = string> {
  items: readonly RailNavItem<T>[];
  value: T;
  onChange: (value: T) => void;
  orientation?: 'vertical' | 'horizontal';
  size?: MasonControlSize;
  ariaLabel?: string;
  layoutId?: string;
  className?: string;
  classNames?: SlotClassNames<RailNavSlot>;
}

/**
 * Out-of-the-box sidebar / settings navigation rail with a Motion `layoutId`
 * sliding `mason-extruded-pill` indicator and guaranteed dark/light contrast
 * (`text-mason-rail-active-ink` on active items).
 */
function RailNavInner<T extends string = string>(
  {
    items,
    value,
    onChange,
    orientation = 'vertical',
    size = 'md',
    ariaLabel = 'Navigation',
    layoutId,
    className,
    classNames,
  }: RailNavProps<T>,
  ref: Ref<HTMLElement>,
) {
  const fallbackId = useId();
  const pillId = layoutId ?? `mason-rail-nav-${fallbackId}`;
  const reducedMotion = useReducedMotionPreference();

  const itemSizeClass =
    size === 'sm'
      ? 'h-mason-sm px-2.5 text-mason-sm rounded-mason-sm gap-2'
      : size === 'lg'
        ? 'h-mason-lg px-3.5 text-mason-lg rounded-mason-md gap-2.5'
        : 'h-mason-md px-3 text-mason-md rounded-mason-md gap-2.5';

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-slot="rail-nav"
      data-orientation={orientation}
      data-size={size}
      className={cn(
        'mason-rail-nav flex gap-1',
        orientation === 'vertical' ? 'flex-col' : 'flex-row items-center',
        classNames?.root,
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            aria-current={active ? 'page' : undefined}
            aria-label={item.ariaLabel}
            data-slot="item"
            data-mason-control={size}
            data-active={active ? '' : undefined}
            onClick={() => onChange(item.id)}
            className={cn(
              'mason-rail-nav-item relative inline-flex shrink-0 items-center border-0 bg-transparent font-mason-sans text-start cursor-pointer select-none outline-none focus-visible:mason-focus-ring transition-colors duration-150',
              orientation === 'vertical' && 'w-full',
              itemSizeClass,
              active
                ? 'is-active font-semibold text-mason-rail-active-ink'
                : 'font-medium text-mason-rail-muted hover:bg-mason-rail-hover hover:text-mason-rail-ink',
              item.disabled && 'opacity-45 cursor-not-allowed pointer-events-none',
              classNames?.item,
            )}
          >
            {active && (
              <motion.span
                layoutId={reducedMotion ? undefined : pillId}
                data-slot="thumb"
                data-mason-depth="raised"
                className={slotClass(
                  'mason-rail-nav-thumb absolute inset-0 rounded-[inherit] mason-extruded-pill z-0',
                  classNames,
                  'thumb',
                )}
                transition={reducedMotion ? { duration: 0 } : masonSpringPill}
                aria-hidden="true"
              />
            )}
            {item.icon && (
              <span
                data-slot="icon"
                className={slotClass(
                  'relative z-[1] inline-flex shrink-0 items-center justify-center',
                  classNames,
                  'icon',
                )}
                aria-hidden="true"
              >
                {item.icon}
              </span>
            )}
            <span
              data-slot="label"
              className={slotClass(
                'relative z-[1] min-w-0 flex-1 truncate',
                classNames,
                'label',
              )}
            >
              {item.label}
            </span>
            {item.badge !== undefined && item.badge !== null && (
              <span
                data-slot="badge"
                className={slotClass(
                  'relative z-[1] inline-flex shrink-0 items-center',
                  classNames,
                  'badge',
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

export const RailNav = forwardRef(RailNavInner) as <T extends string = string>(
  props: RailNavProps<T> & { ref?: Ref<HTMLElement> },
) => ReactElement;
