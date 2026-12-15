import { createContext, forwardRef, useContext, useId, type ReactNode } from 'react';
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type ToggleButtonProps as AriaToggleButtonProps,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
} from 'react-aria-components';
import { AnimatePresence, motion } from 'motion/react';
import { masonSpringCeramic, masonSpringPill, useReducedMotionPreference } from '../motion';
import {
  cn,
  mergeRefs,
  useCarvedPointerLight,
  useMasonSurface,
  type MasonControlSize,
} from '../core';
import { buttonVariants } from './Button';
import { Tooltip, type TooltipProps } from './Tooltip';

export type ToggleButtonSize = 'xs' | MasonControlSize;

interface ToggleGroupContextValue {
  inGroup: boolean;
  selectionMode: 'single' | 'multiple';
  pillId: string;
  size?: ToggleButtonSize;
  preventFocusOnPress?: boolean;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  inGroup: false,
  selectionMode: 'single',
  pillId: 'mason-toggle',
});

const TOGGLE_ITEM_SIZE_CLASS: Record<ToggleButtonSize, string> = {
  xs: 'mason-toggle-item--xs h-6 px-2 text-[11px] rounded-mason-xs',
  sm: 'mason-toggle-item--sm h-[calc(var(--mason-h-sm)-4px)] px-2.5 text-mason-sm rounded-[calc(var(--mason-radius-sm)-2px)]',
  md: 'mason-toggle-item--md h-[calc(var(--mason-h-md)-6px)] px-[11px] text-mason-sm rounded-[calc(var(--mason-radius-md)-3px)]',
  lg: 'mason-toggle-item--lg h-[calc(var(--mason-h-lg)-6px)] px-3.5 text-mason-md rounded-[calc(var(--mason-radius-md)-3px)]',
};

export interface ToggleButtonProps extends Omit<AriaToggleButtonProps, 'className'> {
  size?: ToggleButtonSize;
  isIconOnly?: boolean;
  /** Prevents pointer presses from stealing focus (ideal for rich-text editor toolbars). */
  preventFocusOnPress?: boolean;
  /** Optional tooltip text displayed on hover/focus. */
  tooltip?: ReactNode;
  /** Optional shortcut keys displayed inside the tooltip. */
  shortcut?: string[];
  tooltipPlacement?: TooltipProps['placement'];
  className?: string;
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  {
    size,
    isIconOnly,
    preventFocusOnPress,
    tooltip,
    shortcut,
    tooltipPlacement = 'top',
    className,
    children,
    onMouseDown,
    ...props
  },
  ref,
) {
  const { controlSize } = useMasonSurface();
  const group = useContext(ToggleGroupContext);
  const reducedMotion = useReducedMotionPreference();
  const resolvedSize: ToggleButtonSize = size ?? group.size ?? controlSize ?? 'md';
  const effectivePreventFocus = preventFocusOnPress ?? group.preventFocusOnPress ?? false;

  const lightRef = useCarvedPointerLight<HTMLButtonElement>({
    restEdge: 'top',
    disabled: Boolean(props.isDisabled) || group.inGroup,
  });

  const handleMouseDown: ToggleButtonProps['onMouseDown'] =
    effectivePreventFocus || onMouseDown
      ? (e) => {
          if (effectivePreventFocus) {
            e.preventDefault();
          }
          onMouseDown?.(e);
        }
      : undefined;

  let buttonNode: ReactNode;

  if (group.inGroup) {
    buttonNode = (
      <AriaToggleButton
        {...props}
        ref={ref}
        preventFocusOnPress={effectivePreventFocus}
        onMouseDown={handleMouseDown}
        data-slot="toggle-button"
        data-size={resolvedSize}
        className={({ isSelected }) =>
          cn(
            'mason-toggle-item relative inline-flex items-center justify-center gap-1.5 font-mason-sans leading-none whitespace-nowrap cursor-pointer select-none outline-none',
            TOGGLE_ITEM_SIZE_CLASS[resolvedSize],
            isIconOnly && 'mason-toggle-item--icon px-0 aspect-square',
            isSelected ? 'is-selected font-semibold text-mason-rail-active-ink' : 'font-medium',
            className,
          )
        }
      >
        {(renderProps) => {
          const { isSelected } = renderProps;
          const content = typeof children === 'function' ? children(renderProps) : children;
          return (
            <>
              {group.selectionMode === 'single' ? (
                isSelected && (
                  <motion.span
                    layoutId={reducedMotion ? undefined : group.pillId}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    data-slot="thumb"
                    data-mason-depth="raised"
                    className="mason-toggle-thumb absolute inset-0 rounded-[inherit] mason-extruded-pill z-0"
                    transition={reducedMotion ? { duration: 0 } : masonSpringPill}
                    aria-hidden="true"
                  />
                )
              ) : (
                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.span
                      key="thumb"
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                      transition={reducedMotion ? { duration: 0.08 } : masonSpringCeramic}
                      data-slot="thumb"
                      data-mason-depth="raised"
                      className="mason-toggle-thumb absolute inset-0 rounded-[inherit] mason-extruded-pill z-0"
                      aria-hidden="true"
                    />
                  )}
                </AnimatePresence>
              )}
              <span
                data-slot="label"
                className="mason-toggle-label relative z-[1] inline-flex items-center justify-center gap-1.5"
              >
                {content}
              </span>
            </>
          );
        }}
      </AriaToggleButton>
    );
  } else {
    const standaloneSize: MasonControlSize = resolvedSize === 'xs' ? 'sm' : resolvedSize;
    buttonNode = (
      <AriaToggleButton
        {...props}
        ref={mergeRefs(lightRef, ref)}
        preventFocusOnPress={effectivePreventFocus}
        onMouseDown={handleMouseDown}
        data-slot="toggle-button"
        data-size={resolvedSize}
        data-mason-depth="raised"
        data-mason-interactive="key"
        className={({ isSelected }) =>
          cn(
            buttonVariants({
              variant: 'secondary',
              size: standaloneSize,
              isIconOnly,
            }),
            resolvedSize === 'xs' && 'h-7 px-2 text-[11px]',
            'mason-toggle-standalone',
            isSelected && 'is-selected font-semibold',
            className,
          )
        }
      >
        {children}
      </AriaToggleButton>
    );
  }

  if (tooltip !== undefined && tooltip !== null && !props.isDisabled) {
    return (
      <Tooltip content={tooltip} shortcut={shortcut} placement={tooltipPlacement} delay={260}>
        {buttonNode}
      </Tooltip>
    );
  }

  return buttonNode;
});

export interface ToggleButtonGroupProps extends Omit<AriaToggleButtonGroupProps, 'className'> {
  /** Default control size propagated to child `<ToggleButton>` items (`xs` = 28px compact editor track). */
  size?: ToggleButtonSize;
  /** Prevents child button presses from stealing focus (e.g. preserving rich-text `contentEditable` selection). */
  preventFocusOnPress?: boolean;
  /** Optional custom Motion `layoutId` for the sliding active thumb in `selectionMode="single"`. */
  layoutId?: string;
  className?: string;
}

export const ToggleButtonGroup = forwardRef<HTMLDivElement, ToggleButtonGroupProps>(
  function ToggleButtonGroup(
    { size, preventFocusOnPress = false, layoutId, className, selectionMode = 'single', ...props },
    ref,
  ) {
    const fallbackId = useId();
    const pillId = layoutId ?? `mason-toggle-${fallbackId}`;
    const trackLightRef = useCarvedPointerLight<HTMLDivElement>({
      trackFocus: false,
      restEdge: 'bottom',
      disabled: props.isDisabled,
    });

    const isCompactTrack = size === 'xs' || size === 'sm';

    return (
      <ToggleGroupContext.Provider
        value={{
          inGroup: true,
          selectionMode,
          pillId,
          size,
          preventFocusOnPress,
        }}
      >
        <AriaToggleButtonGroup
          {...props}
          selectionMode={selectionMode}
          ref={mergeRefs(trackLightRef, ref)}
          data-slot="toggle-button-group"
          data-selection-mode={selectionMode}
          data-size={size}
          data-mason-depth="carved"
          className={cn(
            'mason-toggle-group inline-flex items-stretch flex-wrap max-w-full mason-carved',
            isCompactTrack ? 'gap-0.5 p-0.5 rounded-mason-sm' : 'gap-[3px] p-[3px] rounded-mason-md',
            className,
          )}
        />
      </ToggleGroupContext.Provider>
    );
  },
);
