import { forwardRef, useRef, type ReactNode } from 'react';
import {
  Checkbox as AriaCheckbox,
  type CheckboxProps as AriaCheckboxProps,
} from 'react-aria-components';
import { AnimatePresence, motion } from 'motion/react';
import { masonEaseOut, masonSpringCeramic } from '../motion';
import { cn, mergeRefs, slotClass, useCarvedPointerLight, type SlotClassNames } from '../core';

export type CheckboxSlot = 'root' | 'box' | 'jewel' | 'copy' | 'label' | 'description';

export interface CheckboxProps extends Omit<AriaCheckboxProps, 'className' | 'children'> {
  label?: ReactNode;
  description?: ReactNode;
  className?: string;
  classNames?: SlotClassNames<CheckboxSlot>;
  children?: ReactNode;
}

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps>(function Checkbox(
  { label, description, className, classNames, children, ...props },
  ref,
) {
  const rootRef = useRef<HTMLLabelElement>(null);
  const boxLightRef = useCarvedPointerLight<HTMLSpanElement>({
    triggerRef: rootRef,
    trackFocus: false,
    disabled: Boolean(props.isDisabled),
  });

  return (
    <AriaCheckbox
      {...props}
      ref={mergeRefs(rootRef, ref)}
      data-slot="checkbox"
      className={cn(
        'mason-checkbox relative inline-flex items-center gap-2.5 cursor-pointer select-none text-[13.5px] text-mason-ink',
        classNames?.root,
        className,
      )}
    >
      {({ isSelected, isIndeterminate, isPressed, isHovered, isDisabled }) => {
        const active = isSelected || isIndeterminate;
        return (
          <>
            <motion.span
              ref={boxLightRef}
              data-slot="box"
              data-mason-depth="carved"
              className={slotClass(
                'mason-checkbox-box inline-grid place-items-center size-5 rounded-mason-xs shrink-0 pointer-events-none',
                classNames,
                'box',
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
                className={slotClass(
                  'mason-checkbox-jewel inline-grid place-items-center size-[12.5px] rounded-[3.5px] text-white',
                  classNames,
                  'jewel',
                )}
                initial={false}
                animate={
                  active
                    ? { opacity: 1, transform: 'scale(1)' }
                    : { opacity: 0, transform: 'scale(0.4)' }
                }
                transition={masonSpringCeramic}
              >
                <AnimatePresence initial={false} mode="wait">
                  {isIndeterminate ? (
                    <motion.svg
                      key="indeterminate"
                      width="10"
                      height="10"
                      viewBox="0 0 12 12"
                      fill="none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12, ease: masonEaseOut }}
                    >
                      <motion.path
                        d="M2.5 6H9.5"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        exit={{ pathLength: 0 }}
                        transition={{ duration: 0.16, ease: masonEaseOut }}
                      />
                    </motion.svg>
                  ) : isSelected ? (
                    <motion.svg
                      key="checked"
                      width="10"
                      height="10"
                      viewBox="0 0 12 12"
                      fill="none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.1, ease: masonEaseOut }}
                    >
                      <motion.path
                        d="M2.1 6.3L4.85 9.05L9.9 3.1"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        exit={{ pathLength: 0 }}
                        transition={{ duration: 0.19, ease: masonEaseOut }}
                      />
                    </motion.svg>
                  ) : null}
                </AnimatePresence>
              </motion.span>
            </motion.span>
            {(children || label || description) && (
              <span
                data-slot="copy"
                className={slotClass(
                  'mason-checkbox-copy flex flex-col gap-0.5',
                  classNames,
                  'copy',
                )}
              >
                {children ?? (
                  <>
                    {label && (
                      <span
                        data-slot="label"
                        className={slotClass(
                          'mason-checkbox-label font-medium text-mason-ink',
                          classNames,
                          'label',
                        )}
                      >
                        {label}
                      </span>
                    )}
                    {description && (
                      <small
                        data-slot="description"
                        className={slotClass(
                          'mason-checkbox-desc text-[11.5px] text-mason-muted',
                          classNames,
                          'description',
                        )}
                      >
                        {description}
                      </small>
                    )}
                  </>
                )}
              </span>
            )}
          </>
        );
      }}
    </AriaCheckbox>
  );
});
