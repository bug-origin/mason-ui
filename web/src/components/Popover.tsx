import { forwardRef, type ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Heading as AriaHeading,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import {
  cn,
  MasonOverlayPopover,
  slotClass,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';

export type PopoverSlot = 'popover' | 'dialog' | 'title';

export interface PopoverProps {
  trigger: ReactNode;
  children: ReactNode | ((helpers: { close: () => void }) => ReactNode);
  title?: ReactNode;
  ariaLabel?: string;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  placement?: AriaPopoverProps['placement'];
  offset?: number;
  containerPadding?: number;
  isKeyboardDismissDisabled?: boolean;
  stone?: MasonStoneFinish;
  className?: string;
  dialogClassName?: string;
  classNames?: SlotClassNames<PopoverSlot>;
}

export const Popover = forwardRef<HTMLElement, PopoverProps>(function Popover(
  {
    trigger,
    children,
    title,
    ariaLabel,
    isOpen,
    defaultOpen,
    onOpenChange,
    placement = 'bottom',
    offset = 10,
    containerPadding = 16,
    isKeyboardDismissDisabled = false,
    stone,
    className,
    dialogClassName,
    classNames,
  },
  ref,
) {
  return (
    <AriaDialogTrigger
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {trigger}
      <MasonOverlayPopover
        placement={placement}
        offset={offset}
        containerPadding={containerPadding}
        isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        stone={stone}
        className={cn(classNames?.popover, className)}
        motionClassName="mason-popover-motion"
      >
        <AriaDialog
          ref={ref}
          aria-label={title ? undefined : ariaLabel}
          data-slot="dialog"
          className={cn('mason-popover-dialog', classNames?.dialog, dialogClassName)}
        >
          {({ close }) => (
            <>
              {title && (
                <AriaHeading
                  slot="title"
                  data-slot="title"
                  className={slotClass('mason-popover-title', classNames, 'title')}
                >
                  {title}
                </AriaHeading>
              )}
              {typeof children === 'function' ? children({ close }) : children}
            </>
          )}
        </AriaDialog>
      </MasonOverlayPopover>
    </AriaDialogTrigger>
  );
});
