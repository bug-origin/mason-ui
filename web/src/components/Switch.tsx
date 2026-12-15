import { forwardRef, useRef, type ReactNode } from 'react';
import {
  Switch as AriaSwitch,
  type SwitchProps as AriaSwitchProps,
} from 'react-aria-components';
import { motion } from 'motion/react';
import { masonSpringCeramic } from '../motion';
import { cn, mergeRefs, slotClass, useCarvedPointerLight, type SlotClassNames } from '../core';

export type SwitchSlot = 'root' | 'copy' | 'label' | 'description' | 'track' | 'thumb';

export interface SwitchProps extends Omit<AriaSwitchProps, 'className' | 'children'> {
  label?: ReactNode;
  description?: ReactNode;
  labelPosition?: 'left' | 'right';
  className?: string;
  classNames?: SlotClassNames<SwitchSlot>;
  children?: ReactNode;
}

export const Switch = forwardRef<HTMLLabelElement, SwitchProps>(function Switch(
  { label, description, labelPosition = 'left', className, classNames, children, ...props },
  ref,
) {
  const rootRef = useRef<HTMLLabelElement>(null);
  const trackLightRef = useCarvedPointerLight<HTMLSpanElement>({
    triggerRef: rootRef,
    trackFocus: false,
    disabled: Boolean(props.isDisabled),
  });

  const content = children ?? (
    (label || description) && (
      <span
        data-slot="copy"
        className={slotClass('mason-switch-copy flex flex-col gap-0.5', classNames, 'copy')}
      >
        {label && (
          <span
            data-slot="label"
            className={slotClass('mason-switch-label font-medium text-mason-ink', classNames, 'label')}
          >
            {label}
          </span>
        )}
        {description && (
          <small
            data-slot="description"
            className={slotClass(
              'mason-switch-desc text-[11.5px] text-mason-muted',
              classNames,
              'description',
            )}
          >
            {description}
          </small>
        )}
      </span>
    )
  );

  return (
    <AriaSwitch
      {...props}
      ref={mergeRefs(rootRef, ref)}
      data-slot="switch"
      className={cn(
        'mason-switch relative inline-flex items-center justify-between gap-3 cursor-pointer select-none text-mason-body text-[13.5px]',
        `mason-switch--${labelPosition}`,
        classNames?.root,
        className,
      )}
    >
      {({ isPressed, isHovered, isDisabled }) => (
        <>
          {labelPosition === 'left' && content}
          <span
            ref={trackLightRef}
            data-slot="track"
            data-mason-depth="carved"
            className={slotClass(
              'mason-switch-track relative inline-flex items-center rounded-full shrink-0 pointer-events-none',
              classNames,
              'track',
            )}
            aria-hidden="true"
          >
            <motion.span
              layout
              data-slot="thumb"
              data-mason-depth="raised"
              className={slotClass('mason-switch-thumb rounded-full', classNames, 'thumb')}
              animate={{
                transform: isDisabled
                  ? 'scaleX(1) scaleY(1)'
                  : isPressed
                    ? 'scaleX(1.18) scaleY(0.92)'
                    : isHovered
                      ? 'scaleX(1.06) scaleY(1.06)'
                      : 'scaleX(1) scaleY(1)',
              }}
              transition={masonSpringCeramic}
            />
          </span>
          {labelPosition === 'right' && content}
        </>
      )}
    </AriaSwitch>
  );
});
