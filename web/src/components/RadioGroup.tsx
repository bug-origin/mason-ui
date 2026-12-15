import { forwardRef, useRef, type ReactNode } from 'react';
import {
  Label as AriaLabel,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
} from 'react-aria-components';
import { motion } from 'motion/react';
import { masonSpringCeramic } from '../motion';
import { cn, mergeRefs, slotClass, useCarvedPointerLight, type SlotClassNames } from '../core';

export type RadioGroupSlot = 'root' | 'label' | 'items';

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, 'className' | 'children'> {
  label?: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  classNames?: SlotClassNames<RadioGroupSlot>;
  children?: ReactNode;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { label, orientation = 'horizontal', className, classNames, children, ...props },
  ref,
) {
  return (
    <AriaRadioGroup
      {...props}
      ref={ref}
      orientation={orientation}
      data-slot="radio-group"
      className={cn(
        'mason-radio-group flex flex-col gap-2.5',
        `mason-radio-group--${orientation}`,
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
      <div
        data-slot="items"
        className={slotClass(
          cn(
            'mason-radio-items flex',
            orientation === 'vertical' ? 'flex-col gap-2.5' : 'flex-wrap gap-[18px]',
          ),
          classNames,
          'items',
        )}
      >
        {children}
      </div>
    </AriaRadioGroup>
  );
});

export type RadioSlot = 'root' | 'ring' | 'jewel' | 'label';

export interface RadioProps extends Omit<AriaRadioProps, 'className' | 'children'> {
  className?: string;
  classNames?: SlotClassNames<RadioSlot>;
  children?: ReactNode;
}

export const Radio = forwardRef<HTMLLabelElement, RadioProps>(function Radio(
  { className, classNames, children, ...props },
  ref,
) {
  const rootRef = useRef<HTMLLabelElement>(null);
  const ringLightRef = useCarvedPointerLight<HTMLSpanElement>({
    triggerRef: rootRef,
    trackFocus: false,
    disabled: Boolean(props.isDisabled),
  });

  return (
    <AriaRadio
      {...props}
      ref={mergeRefs(rootRef, ref)}
      data-slot="radio"
      className={cn(
        'mason-radio relative inline-flex items-center gap-[9px] cursor-pointer select-none text-[13.5px] text-mason-ink',
        classNames?.root,
        className,
      )}
    >
      {({ isSelected, isPressed, isHovered, isDisabled }) => (
        <>
          <motion.span
            ref={ringLightRef}
            data-slot="ring"
            data-mason-depth="carved"
            className={slotClass(
              'mason-radio-ring inline-grid place-items-center size-5 rounded-full shrink-0 pointer-events-none',
              classNames,
              'ring',
            )}
            aria-hidden="true"
            animate={{
              transform: isDisabled
                ? 'scale(1)'
                : isPressed
                  ? 'scale(0.88)'
                  : isHovered
                    ? 'scale(1.06)'
                    : 'scale(1)',
            }}
            transition={masonSpringCeramic}
          >
            <motion.span
              data-slot="jewel"
              className={slotClass('mason-radio-jewel size-[9.5px] rounded-full', classNames, 'jewel')}
              initial={false}
              animate={
                isSelected
                  ? { opacity: 1, transform: 'scale(1)' }
                  : { opacity: 0, transform: 'scale(0.35)' }
              }
              transition={masonSpringCeramic}
            />
          </motion.span>
          {children && (
            <span
              data-slot="label"
              className={slotClass('mason-radio-label font-medium', classNames, 'label')}
            >
              {children}
            </span>
          )}
        </>
      )}
    </AriaRadio>
  );
});
