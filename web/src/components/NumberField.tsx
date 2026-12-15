import { forwardRef, useRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Group as AriaGroup,
  Input as AriaInput,
  Label as AriaLabel,
  NumberField as AriaNumberField,
  Text as AriaText,
  type NumberFieldProps as AriaNumberFieldProps,
} from 'react-aria-components';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { useReducedMotionPreference } from '../motion';
import {
  cn,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type MasonControlSize,
  type SlotClassNames,
} from '../core';

export type NumberFieldSlot =
  | 'root'
  | 'label'
  | 'group'
  | 'decrement'
  | 'input'
  | 'unit'
  | 'increment'
  | 'description'
  | 'error';

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, 'className' | 'children'> {
  label?: ReactNode;
  size?: MasonControlSize;
  description?: ReactNode;
  errorMessage?: ReactNode;
  unit?: ReactNode;
  className?: string;
  classNames?: SlotClassNames<NumberFieldSlot>;
}

const NUMBER_SIZE_CLASS: Record<MasonControlSize, string> = {
  sm: 'mason-control--sm h-mason-sm text-mason-sm rounded-mason-sm',
  md: 'mason-control--md h-mason-md text-mason-md rounded-mason-md',
  lg: 'mason-control--lg h-mason-lg text-mason-lg rounded-mason-md',
};

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(function NumberField(
  {
    label,
    size,
    description,
    errorMessage,
    unit,
    className,
    classNames,
    onChange,
    ...props
  },
  ref,
) {
  const messages = useMasonMessages();
  const invalid = Boolean(errorMessage) || props.isInvalid;
  const sizeClass = size
    ? NUMBER_SIZE_CLASS[size]
    : 'h-mason-control text-mason-md rounded-mason-md';
  const reducedMotion = useReducedMotionPreference();
  const groupLightRef = useCarvedPointerLight<HTMLDivElement>({
    disabled: Boolean(props.isDisabled),
    restEdge: 'bottom',
  });
  const decLightRef = useCarvedPointerLight<HTMLButtonElement>({
    disabled: Boolean(props.isDisabled),
    trackFocus: false,
    restEdge: 'top',
  });
  const incLightRef = useCarvedPointerLight<HTMLButtonElement>({
    disabled: Boolean(props.isDisabled),
    trackFocus: false,
    restEdge: 'top',
  });

  const lastValueRef = useRef<number | undefined>(props.value ?? props.defaultValue);
  const bumpY = useMotionValue(0);
  const bumpScale = useMotionValue(1);
  const bumpTransform = useTransform(
    [bumpY, bumpScale],
    ([y, s]: number[]) => `translate3d(0px, ${y.toFixed(2)}px, 0px) scale(${s.toFixed(4)})`,
  );

  function triggerStepNudge(direction: 1 | -1) {
    if (reducedMotion) return;
    bumpY.set(direction * -3.5);
    bumpScale.set(1.065);
    animate(bumpY, 0, { type: 'spring', stiffness: 520, damping: 28, mass: 0.55 });
    animate(bumpScale, 1, { type: 'spring', stiffness: 520, damping: 28, mass: 0.55 });
  }

  return (
    <AriaNumberField
      {...props}
      ref={ref}
      onChange={(next) => {
        if (typeof lastValueRef.current === 'number' && !Number.isNaN(next)) {
          if (next > lastValueRef.current) triggerStepNudge(1);
          else if (next < lastValueRef.current) triggerStepNudge(-1);
        }
        lastValueRef.current = next;
        onChange?.(next);
      }}
      isInvalid={invalid}
      data-slot="number-field"
      className={cn(
        'mason-field mason-number-field flex flex-col gap-1.5',
        classNames?.root,
        className,
      )}
    >
      {label && (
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
      )}
      <AriaGroup
        ref={groupLightRef}
        data-slot="group"
        data-mason-depth="carved"
        data-mason-control={size}
        className={cn(
          'mason-number-group flex items-center p-[3px] gap-1',
          sizeClass,
          classNames?.group,
        )}
      >
        <AriaButton
          ref={decLightRef}
          slot="decrement"
          data-slot="decrement"
          className={slotClass(
            'mason-number-step inline-grid place-items-center h-full aspect-square rounded-[calc(var(--mason-radius-md)-3px)] text-mason-ink cursor-pointer shrink-0',
            classNames,
            'decrement',
          )}
          aria-label={messages.numberDecrement}
        >
          <Minus size={13} aria-hidden="true" />
        </AriaButton>
        <motion.div
          className="mason-number-input-wrap flex-1 min-w-0 flex items-center justify-center gap-1 px-1.5"
          style={{ transform: bumpTransform }}
        >
          <AriaInput
            data-slot="input"
            className={slotClass(
              'mason-number-input mason-tabular w-full min-w-0 border-0 bg-transparent text-mason-ink caret-[var(--mason-caret)] font-mason-mono text-[length:inherit] font-semibold text-center outline-none',
              classNames,
              'input',
            )}
          />
          {unit && (
            <span
              data-slot="unit"
              className={slotClass(
                'mason-number-unit text-[11.5px] text-mason-muted shrink-0',
                classNames,
                'unit',
              )}
            >
              {unit}
            </span>
          )}
        </motion.div>
        <AriaButton
          ref={incLightRef}
          slot="increment"
          data-slot="increment"
          className={slotClass(
            'mason-number-step inline-grid place-items-center h-full aspect-square rounded-[calc(var(--mason-radius-md)-3px)] text-mason-ink cursor-pointer shrink-0',
            classNames,
            'increment',
          )}
          aria-label={messages.numberIncrement}
        >
          <Plus size={13} aria-hidden="true" />
        </AriaButton>
      </AriaGroup>
      {description && !errorMessage && (
        <AriaText
          slot="description"
          data-slot="description"
          className={slotClass(
            'mason-field-hint text-[11.5px] text-mason-muted leading-[1.45]',
            classNames,
            'description',
          )}
        >
          {description}
        </AriaText>
      )}
      {errorMessage && (
        <AriaText
          slot="errorMessage"
          data-slot="error"
          className={slotClass(
            'mason-field-error text-[11.5px] text-mason-rose leading-[1.45]',
            classNames,
            'error',
          )}
        >
          {errorMessage}
        </AriaText>
      )}
    </AriaNumberField>
  );
});
