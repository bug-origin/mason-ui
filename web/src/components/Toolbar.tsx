import {
  createContext,
  forwardRef,
  useContext,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import {
  Button as AriaButton,
  Separator as AriaSeparator,
  Toolbar as AriaToolbar,
  type ButtonProps as AriaButtonProps,
  type SeparatorProps as AriaSeparatorProps,
  type ToolbarProps as AriaToolbarProps,
} from 'react-aria-components';
import { AnimatePresence, motion } from 'motion/react';
import { masonSpringCeramic, useReducedMotionPreference } from '../motion';
import { cn, slotClass, type SlotClassNames } from '../core/cn';
import { mergeRefs } from '../core/refs';
import { useCarvedPointerLight } from '../core/pointer-light';
import { Tooltip, type TooltipProps } from './Tooltip';

export type ToolbarSize = 'xs' | 'sm' | 'md';
export type ToolbarOrientation = 'horizontal' | 'vertical';
export type ToolbarButtonSlot = 'root' | 'thumb' | 'label';

interface ToolbarContextValue {
  size: ToolbarSize;
  orientation: ToolbarOrientation;
  preventFocusOnPress: boolean;
  tooltipPlacement: TooltipProps['placement'];
}

const ToolbarContext = createContext<ToolbarContextValue>({
  size: 'sm',
  orientation: 'horizontal',
  preventFocusOnPress: false,
  tooltipPlacement: 'top',
});

export interface ToolbarProps extends Omit<AriaToolbarProps, 'className'> {
  /** Toolbar height tier (`xs` = 28px compact editor ribbon, `sm` = 32px, `md` = 38px). */
  size?: ToolbarSize;
  /** Propagates `preventFocusOnPress` to child `<ToolbarButton>` items so `contentEditable` selections stay active. */
  preventFocusOnPress?: boolean;
  /** Default tooltip placement for child `<ToolbarButton>` items. */
  tooltipPlacement?: TooltipProps['placement'];
  className?: string;
}

/**
 * Keyboard-accessible desktop editor ribbon built on React Aria `Toolbar`
 * (arrow-key roving focus across buttons and groups).
 */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  {
    orientation = 'horizontal',
    size = 'sm',
    preventFocusOnPress = false,
    tooltipPlacement = 'top',
    className,
    children,
    ...props
  },
  ref,
) {
  return (
    <ToolbarContext.Provider
      value={{
        size,
        orientation,
        preventFocusOnPress,
        tooltipPlacement,
      }}
    >
      <AriaToolbar
        {...props}
        ref={ref}
        orientation={orientation}
        data-slot="toolbar"
        data-orientation={orientation}
        data-size={size}
        className={cn(
          'mason-toolbar inline-flex max-w-full',
          orientation === 'vertical'
            ? 'flex-col items-center gap-1.5'
            : 'flex-row flex-wrap items-center gap-1.5',
          className,
        )}
      >
        {children}
      </AriaToolbar>
    </ToolbarContext.Provider>
  );
});

export interface ToolbarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional size override for this group. Inherits from `<Toolbar>` by default. */
  size?: ToolbarSize;
  /** Accessible group label (alias for `aria-label`). */
  ariaLabel?: string;
  /** Renders the recessed `mason-carved` channel with 360° pointer light (default `true`). */
  carved?: boolean;
  /** Overrides `preventFocusOnPress` for buttons inside this group. */
  preventFocusOnPress?: boolean;
  isDisabled?: boolean;
}

const TOOLBAR_GROUP_SIZE_CLASS: Record<ToolbarSize, string> = {
  xs: 'mason-toolbar-group--xs p-0.5 gap-0.5 rounded-mason-sm',
  sm: 'mason-toolbar-group--sm p-0.5 gap-0.5 rounded-mason-sm',
  md: 'mason-toolbar-group--md p-[3px] gap-[3px] rounded-mason-md',
};

/**
 * Recessed `mason-carved` stone channel grouping related ribbon actions
 * (e.g. Undo/Redo, Bold/Italic/Underline, Insert) with live 360° pointer tracking.
 */
export const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(function ToolbarGroup(
  {
    size,
    ariaLabel,
    carved = true,
    preventFocusOnPress,
    isDisabled = false,
    className,
    children,
    'aria-label': ariaLabelProp,
    ...props
  },
  ref,
) {
  const parent = useContext(ToolbarContext);
  const resolvedSize = size ?? parent.size;
  const resolvedPreventFocus = preventFocusOnPress ?? parent.preventFocusOnPress;
  const lightRef = useCarvedPointerLight<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'bottom',
    disabled: !carved || isDisabled,
  });

  const groupContent = (
    <div
      {...props}
      ref={mergeRefs(lightRef, ref)}
      role="group"
      aria-label={ariaLabel ?? ariaLabelProp}
      data-slot="toolbar-group"
      data-orientation={parent.orientation}
      data-size={resolvedSize}
      data-mason-depth={carved ? 'carved' : 'flush'}
      className={cn(
        'mason-toolbar-group inline-flex items-center shrink-0',
        parent.orientation === 'vertical' ? 'flex-col' : 'flex-row',
        carved
          ? cn('mason-carved', TOOLBAR_GROUP_SIZE_CLASS[resolvedSize])
          : 'gap-0.5',
        className,
      )}
    >
      {children}
    </div>
  );

  if (size !== undefined || preventFocusOnPress !== undefined) {
    return (
      <ToolbarContext.Provider
        value={{
          ...parent,
          size: resolvedSize,
          preventFocusOnPress: resolvedPreventFocus,
        }}
      >
        {groupContent}
      </ToolbarContext.Provider>
    );
  }

  return groupContent;
});

const TOOLBAR_BTN_SIZE_CLASS: Record<ToolbarSize, { standard: string; iconOnly: string }> = {
  xs: {
    standard: 'mason-toolbar-btn--xs h-6 px-2 text-[11px] rounded-mason-xs',
    iconOnly: 'mason-toolbar-btn--xs mason-toolbar-btn--icon h-6 w-6 px-0 text-[11px] rounded-mason-xs',
  },
  sm: {
    standard: 'mason-toolbar-btn--sm h-7 px-2.5 text-mason-sm rounded-[calc(var(--mason-radius-sm)-2px)]',
    iconOnly: 'mason-toolbar-btn--sm mason-toolbar-btn--icon h-7 w-7 px-0 text-mason-sm rounded-[calc(var(--mason-radius-sm)-2px)]',
  },
  md: {
    standard: 'mason-toolbar-btn--md h-8 px-3 text-mason-sm rounded-[calc(var(--mason-radius-md)-3px)]',
    iconOnly: 'mason-toolbar-btn--md mason-toolbar-btn--icon h-8 w-8 px-0 text-mason-sm rounded-[calc(var(--mason-radius-md)-3px)]',
  },
};

export interface ToolbarButtonProps extends Omit<AriaButtonProps, 'className' | 'children'> {
  /** Active / toggled state — pops an extruded `mason-extruded-pill` ceramic cap via `masonSpringCeramic`. */
  isActive?: boolean;
  /** Compact square hit target for icon-only toolbar actions. */
  isIconOnly?: boolean;
  /** Size override; inherits from `<ToolbarGroup>` / `<Toolbar>` when omitted. */
  size?: ToolbarSize;
  /** Prevents pointer press from stealing editor focus (`contentEditable`). */
  preventFocusOnPress?: boolean;
  /** Built-in `<Tooltip>` label shown on hover/focus. */
  tooltip?: ReactNode;
  /** Optional keyboard shortcut caps displayed inside the tooltip (e.g. `['⌘', 'B']`). */
  shortcut?: string[];
  tooltipPlacement?: TooltipProps['placement'];
  /** Convenience alias for `aria-label`. Falls back to string `tooltip` when `isIconOnly` is true. */
  ariaLabel?: string;
  className?: string;
  classNames?: SlotClassNames<ToolbarButtonSlot>;
  children?: ReactNode;
}

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  function ToolbarButton(
    {
      isActive,
      isIconOnly = false,
      size,
      preventFocusOnPress,
      tooltip,
      shortcut,
      tooltipPlacement,
      ariaLabel,
      className,
      classNames,
      children,
      onMouseDown,
      'aria-label': ariaLabelProp,
      'aria-pressed': ariaPressedProp,
      ...props
    },
    ref,
  ) {
    const ctx = useContext(ToolbarContext);
    const reducedMotion = useReducedMotionPreference();
    const resolvedSize = size ?? ctx.size;
    const effectivePreventFocus = preventFocusOnPress ?? ctx.preventFocusOnPress;
    const resolvedPlacement = tooltipPlacement ?? ctx.tooltipPlacement;
    const resolvedAriaLabel =
      ariaLabel ??
      ariaLabelProp ??
      (isIconOnly && typeof tooltip === 'string' ? tooltip : undefined);
    const resolvedAriaPressed = ariaPressedProp ?? (isActive !== undefined ? isActive : undefined);

    const handleMouseDown: ToolbarButtonProps['onMouseDown'] =
      effectivePreventFocus || onMouseDown
        ? (e) => {
            if (effectivePreventFocus) {
              e.preventDefault();
            }
            onMouseDown?.(e);
          }
        : undefined;

    const buttonEl = (
      <AriaButton
        {...props}
        ref={ref}
        aria-label={resolvedAriaLabel}
        aria-pressed={resolvedAriaPressed}
        preventFocusOnPress={effectivePreventFocus}
        onMouseDown={handleMouseDown}
        data-slot="toolbar-button"
        data-size={resolvedSize}
        data-active={isActive ? '' : undefined}
        className={cn(
          'mason-toolbar-btn relative inline-flex shrink-0 items-center justify-center gap-1.5 border-0 bg-transparent font-mason-sans leading-none whitespace-nowrap cursor-pointer select-none outline-none',
          isIconOnly
            ? TOOLBAR_BTN_SIZE_CLASS[resolvedSize].iconOnly
            : TOOLBAR_BTN_SIZE_CLASS[resolvedSize].standard,
          isActive ? 'is-active font-semibold text-mason-rail-active-ink' : 'font-medium',
          classNames?.root,
          className,
        )}
      >
        <AnimatePresence initial={false}>
          {isActive && (
            <motion.span
              key="thumb"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
              transition={reducedMotion ? { duration: 0.08 } : masonSpringCeramic}
              data-slot="thumb"
              data-mason-depth="raised"
              className={slotClass(
                'mason-toolbar-thumb absolute inset-0 rounded-[inherit] mason-extruded-pill z-0',
                classNames,
                'thumb',
              )}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>
        <span
          data-slot="label"
          className={slotClass(
            'mason-toolbar-label relative z-[1] inline-flex items-center justify-center gap-1.5',
            classNames,
            'label',
          )}
        >
          {children}
        </span>
      </AriaButton>
    );

    if (tooltip !== undefined && tooltip !== null && !props.isDisabled) {
      return (
        <Tooltip
          content={tooltip}
          shortcut={shortcut}
          placement={resolvedPlacement}
          delay={260}
        >
          {buttonEl}
        </Tooltip>
      );
    }

    return buttonEl;
  },
);

export interface ToolbarSeparatorProps extends Omit<AriaSeparatorProps, 'className'> {
  className?: string;
}

/**
 * Hairline stone seam dividing adjacent toolbar controls or groups.
 * Automatically orients perpendicular to the enclosing `<Toolbar>`.
 */
export const ToolbarSeparator = forwardRef<HTMLElement, ToolbarSeparatorProps>(
  function ToolbarSeparator({ orientation, className, ...props }, ref) {
    const ctx = useContext(ToolbarContext);
    const resolvedOrientation =
      orientation ?? (ctx.orientation === 'vertical' ? 'horizontal' : 'vertical');

    return (
      <AriaSeparator
        {...props}
        ref={ref}
        orientation={resolvedOrientation}
        data-slot="toolbar-separator"
        data-orientation={resolvedOrientation}
        className={cn(
          'mason-toolbar-separator shrink-0 bg-mason-divider',
          resolvedOrientation === 'vertical' ? 'w-px h-4 mx-0.5 self-center' : 'h-px w-4 my-0.5 self-center',
          className,
        )}
      />
    );
  },
);
