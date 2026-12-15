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

  return (
    <div
      ref={mergeRefs(trackLightRef, ref)}
      role="radiogroup"
      aria-label={ariaLabel ?? messages.segmentedAriaLabel}
      data-slot="segmented"
      data-mason-depth="carved"
      data-mason-control={size}
      className={cn(
        'mason-segmented',
        `mason-segmented--${size}`,
        fullWidth && 'mason-segmented--full',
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
            className={cn('mason-segmented-item', active && 'is-active', classNames?.item)}
            onClick={() => onChange(option.id)}
          >
            {active && (
              <motion.span
                layoutId={pillId}
                data-slot="thumb"
                data-mason-depth="raised"
                className={slotClass('mason-segmented-thumb', classNames, 'thumb')}
                transition={masonSpringPill}
                aria-hidden="true"
              />
            )}
            <span data-slot="label" className={slotClass('mason-segmented-label', classNames, 'label')}>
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
