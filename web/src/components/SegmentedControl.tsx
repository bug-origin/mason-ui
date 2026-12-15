import { forwardRef, useId, type ReactElement, type ReactNode, type Ref } from 'react';
import { Focusable } from 'react-aria-components';
import { motion } from 'motion/react';
import { masonSpringPill, useReducedMotionPreference } from '../motion';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type MasonControlSize,
  type SlotClassNames,
} from '../core';
import { Tooltip, type TooltipProps } from './Tooltip';

export type SegmentedControlSlot = 'root' | 'item' | 'thumb' | 'label';
export type SegmentedControlSize = 'xs' | MasonControlSize;

export interface SegmentedOption<T extends string = string> {
  id: T;
  /** Visible text label. Optional when rendering icon-only segments (`iconOnly`). */
  label?: ReactNode;
  icon?: ReactNode;
  ariaLabel?: string;
  /** Optional tooltip text. When `iconOnly` is enabled and omitted, falls back to `ariaLabel` or `label`. */
  tooltip?: ReactNode;
  /** Optional keyboard shortcut caps displayed inside the built-in tooltip. */
  shortcut?: string[];
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  /** Active option ID, or `null` for mixed/indeterminate editor selections with no active thumb. */
  value: T | null;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: SegmentedControlSize;
  /** Compact icon-only mode with tight square sizing and automatic `<Tooltip>` hints. */
  iconOnly?: boolean;
  /** Prevents pointer presses from stealing focus (e.g. preserving `contentEditable` selection in editors). */
  preventFocusOnPress?: boolean;
  /** Placement for built-in option tooltips (default `'top'`). */
  tooltipPlacement?: TooltipProps['placement'];
  fullWidth?: boolean;
  layoutId?: string;
  className?: string;
  classNames?: SlotClassNames<SegmentedControlSlot>;
}

function SegmentedControlInner<T extends string = string>(
  {
    options,
    value,
    onChange,
    ariaLabel,
    size = 'md',
    iconOnly = false,
    preventFocusOnPress = false,
    tooltipPlacement = 'top',
    fullWidth = false,
    layoutId,
    className,
    classNames,
  }: SegmentedControlProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const messages = useMasonMessages();
  const fallbackId = useId();
  const pillId = layoutId ?? `mason-seg-${fallbackId}`;
  const reducedMotion = useReducedMotionPreference();
  const trackLightRef = useCarvedPointerLight<HTMLDivElement>({ trackFocus: false });

  const rootSizeClass =
    size === 'xs'
      ? 'mason-segmented--xs h-7 p-0.5 rounded-mason-sm gap-0.5'
      : size === 'sm'
        ? 'mason-segmented--sm h-mason-sm p-0.5 rounded-mason-sm gap-0.5'
        : size === 'lg'
          ? 'mason-segmented--lg h-mason-lg p-[3px] rounded-mason-md gap-[3px]'
          : 'mason-segmented--md h-mason-md p-[3px] rounded-mason-md gap-[3px]';

  const itemSizeClass = iconOnly
    ? size === 'xs'
      ? 'px-1.5 min-w-[24px] text-[11px] rounded-mason-xs'
      : size === 'sm'
        ? 'px-1.5 min-w-[28px] text-[11px] rounded-mason-xs'
        : size === 'lg'
          ? 'px-2.5 min-w-[38px] text-mason-md rounded-[calc(var(--mason-radius-md)-3px)]'
          : 'px-2 min-w-[32px] text-mason-sm rounded-[calc(var(--mason-radius-md)-3px)]'
    : size === 'xs'
      ? 'px-2 text-[11px] rounded-mason-xs'
      : size === 'sm'
        ? 'px-[9px] text-[11px] rounded-mason-xs'
        : size === 'lg'
          ? 'px-3.5 text-mason-md rounded-[calc(var(--mason-radius-md)-3px)]'
          : 'px-[11px] text-mason-sm rounded-[calc(var(--mason-radius-md)-3px)]';

  return (
    <div
      ref={mergeRefs(trackLightRef, ref)}
      role="radiogroup"
      aria-label={ariaLabel ?? messages.segmentedAriaLabel}
      data-slot="segmented"
      data-mason-depth="carved"
      data-size={size}
      data-icon-only={iconOnly ? '' : undefined}
      data-mason-control={size === 'xs' ? undefined : size}
      className={cn(
        'mason-segmented grid-flow-col auto-cols-[minmax(0,1fr)] mason-carved',
        fullWidth ? 'mason-segmented--full grid w-full' : 'inline-grid',
        iconOnly && 'mason-segmented--icon-only',
        rootSizeClass,
        classNames?.root,
        className,
      )}
    >
      {options.map((option) => {
        const active = value != null && option.id === value;
        const resolvedAriaLabel =
          option.ariaLabel ??
          (iconOnly && typeof option.label === 'string' ? option.label : undefined);
        const tooltipContent =
          option.tooltip ?? (iconOnly ? (option.ariaLabel ?? option.label) : undefined);

        const buttonEl = (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={resolvedAriaLabel}
            disabled={option.disabled}
            data-slot="item"
            data-active={active ? '' : undefined}
            className={cn(
              'mason-segmented-item relative inline-flex items-center justify-center h-full border-0 bg-transparent font-mason-sans cursor-pointer select-none',
              itemSizeClass,
              active ? 'is-active font-semibold' : 'font-medium',
              classNames?.item,
            )}
            onMouseDown={preventFocusOnPress ? (e) => e.preventDefault() : undefined}
            onClick={() => onChange(option.id)}
          >
            {active && (
              <motion.span
                layoutId={reducedMotion ? undefined : pillId}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                data-slot="thumb"
                data-mason-depth="raised"
                className={slotClass(
                  'mason-segmented-thumb absolute inset-0 rounded-[inherit] mason-extruded-pill z-0',
                  classNames,
                  'thumb',
                )}
                transition={reducedMotion ? { duration: 0 } : masonSpringPill}
                aria-hidden="true"
              />
            )}
            <span
              data-slot="label"
              className={slotClass(
                'mason-segmented-label relative z-[1] inline-flex items-center justify-center gap-[5px]',
                classNames,
                'label',
              )}
            >
              {option.icon}
              {!iconOnly && option.label !== undefined && option.label !== null && (
                <span>{option.label}</span>
              )}
            </span>
          </button>
        );

        if (tooltipContent !== undefined && tooltipContent !== null && !option.disabled) {
          return (
            <Tooltip
              key={option.id}
              content={tooltipContent}
              shortcut={option.shortcut}
              placement={tooltipPlacement}
              delay={260}
            >
              <Focusable>{buttonEl}</Focusable>
            </Tooltip>
          );
        }

        return buttonEl;
      })}
    </div>
  );
}

export const SegmentedControl = forwardRef(SegmentedControlInner) as <T extends string = string>(
  props: SegmentedControlProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
