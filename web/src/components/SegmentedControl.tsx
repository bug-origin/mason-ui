import { forwardRef, useId, type ReactElement, type ReactNode, type Ref } from 'react';
import { motion } from 'motion/react';
import { masonSpringPill } from '../motion';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type MasonControlSize,
  type SlotClassNames,
} from '../core';

export type SegmentedControlSlot = 'root' | 'item' | 'thumb' | 'label';

export interface SegmentedOption<T extends string = string> {
  id: T;
  label: ReactNode;
  icon?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: MasonControlSize;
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
  const trackLightRef = useCarvedPointerLight<HTMLDivElement>({ trackFocus: false });

  const rootSizeClass =
    size === 'sm'
      ? 'mason-segmented--sm h-mason-sm p-0.5 rounded-mason-sm'
      : size === 'lg'
        ? 'mason-segmented--lg h-mason-lg p-[3px] rounded-mason-md'
        : 'mason-segmented--md h-mason-md p-[3px] rounded-mason-md';
  const itemSizeClass =
    size === 'sm'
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
      data-mason-control={size}
      className={cn(
        'mason-segmented grid-flow-col auto-cols-[minmax(0,1fr)] gap-[3px] mason-carved',
        fullWidth ? 'mason-segmented--full grid w-full' : 'inline-grid',
        rootSizeClass,
        classNames?.root,
        className,
      )}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={option.ariaLabel}
            disabled={option.disabled}
            data-slot="item"
            data-active={active ? '' : undefined}
            className={cn(
              'mason-segmented-item relative inline-flex items-center justify-center h-full border-0 bg-transparent font-mason-sans cursor-pointer select-none',
              itemSizeClass,
              active ? 'is-active font-semibold' : 'font-medium',
              classNames?.item,
            )}
            onClick={() => onChange(option.id)}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                data-slot="thumb"
                data-mason-depth="raised"
                className={slotClass(
                  'mason-segmented-thumb absolute inset-0 rounded-[inherit] mason-extruded-pill z-0',
                  classNames,
                  'thumb',
                )}
                transition={masonSpringPill}
                aria-hidden="true"
              />
            )}
            <span
              data-slot="label"
              className={slotClass(
                'mason-segmented-label relative z-[1] inline-flex items-center gap-[5px]',
                classNames,
                'label',
              )}
            >
              {option.icon}
              <span>{option.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const SegmentedControl = forwardRef(SegmentedControlInner) as <T extends string = string>(
  props: SegmentedControlProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
