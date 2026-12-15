import { forwardRef, type ReactNode } from 'react';
import {
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from 'react-aria-components';
import { Kbd } from './Kbd';
import {
  cn,
  getMasonSurfaceAttributes,
  slotClass,
  useMasonSurface,
  type SlotClassNames,
} from '../core';

export type TooltipSlot = 'tooltip' | 'inner' | 'text' | 'keys';

export interface TooltipProps {
  /** Brief explanatory label displayed inside the obsidian tooltip capsule. */
  content: ReactNode;
  /** Optional trailing keyboard shortcut cap(s). */
  shortcut?: string[];
  placement?: AriaTooltipProps['placement'];
  /** Warmup delay before first tooltip opens (default `320ms`; subsequent hover is instant via React Aria). */
  delay?: number;
  closeDelay?: number;
  offset?: number;
  isDisabled?: boolean;
  className?: string;
  classNames?: SlotClassNames<TooltipSlot>;
  /** Must be a focusable / React Aria pressable trigger (e.g. `<Button>`, `<IconButton>`). */
  children: ReactNode;
}

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  {
    content,
    shortcut,
    placement = 'top',
    delay = 320,
    closeDelay = 80,
    offset = 8,
    isDisabled = false,
    className,
    classNames,
    children,
  },
  ref,
) {
  const surfaceAttrs = getMasonSurfaceAttributes(useMasonSurface());

  return (
    <AriaTooltipTrigger delay={delay} closeDelay={closeDelay} isDisabled={isDisabled}>
      {children}
      <AriaTooltip
        ref={ref}
        placement={placement}
        offset={offset}
        {...surfaceAttrs}
        data-slot="tooltip"
        className={cn(
          'mason-tooltip z-[120] bg-transparent border-0 shadow-none pointer-events-none',
          classNames?.tooltip,
          className,
        )}
      >
        <span
          data-slot="inner"
          data-mason-depth="float"
          className={slotClass(
            'mason-tooltip-inner inline-flex items-center gap-[7px] max-w-[260px] px-2.5 py-1.5 rounded-[10px] mason-sheet text-mason-ink text-[11.5px] font-medium leading-[1.35]',
            classNames,
            'inner',
          )}
        >
          <span data-slot="text" className={slotClass('mason-tooltip-text', classNames, 'text')}>
            {content}
          </span>
          {shortcut && shortcut.length > 0 && (
            <span
              data-slot="keys"
              className={slotClass(
                'mason-tooltip-keys inline-flex items-center gap-0.5',
                classNames,
                'keys',
              )}
              aria-hidden="true"
            >
              {shortcut.map((k, idx) => (
                <Kbd key={`${k}-${idx}`} className="min-h-[18px] px-[5px] text-[10px]">
                  {k}
                </Kbd>
              ))}
            </span>
          )}
        </span>
      </AriaTooltip>
    </AriaTooltipTrigger>
  );
});
