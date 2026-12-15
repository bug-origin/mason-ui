import { useCallback, type ReactNode } from 'react';
import {
  Popover as AriaPopover,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { cn } from './cn';
import { useCarvedPointerLightRef } from './pointer-light';
import {
  getMasonSurfaceAttributes,
  isLightStoneFinish,
  useMasonSurface,
  type MasonStoneFinish,
  type MasonSurfaceTheme,
} from './surface';

export interface MasonOverlayPopoverProps extends Omit<AriaPopoverProps, 'className' | 'children'> {
  className?: string;
  motionClassName?: string;
  /** Optional explicit stone override; defaults to inherited `MasonSurfaceProvider` context. */
  stone?: MasonStoneFinish;
  /** Optional explicit theme override; defaults to inherited `MasonSurfaceProvider` context. */
  theme?: MasonSurfaceTheme;
  children: ReactNode | ((renderProps: { placement: string | null }) => ReactNode);
}

/**
 * Shared Level +2 Floating Overlay primitive for Select, DropdownMenu, and Popover.
 * Automatically inherits stone finish & polarity via `useMasonSurface()`, and relies on
 * React Aria's native `[data-entering]` / `[data-exiting]` lifecycle + `--trigger-anchor-point`
 * so the entire floating monolith (surface, border, shadow, and content) glides smoothly in and out.
 */
export function MasonOverlayPopover({
  className,
  motionClassName,
  offset = 8,
  stone,
  theme,
  children,
  ...props
}: MasonOverlayPopoverProps) {
  const inherited = useMasonSurface();
  const resolvedStone = stone ?? inherited.stone;
  const resolvedTheme =
    theme ?? (stone ? (isLightStoneFinish(stone) ? 'light' : 'dark') : inherited.theme);
  const surfaceAttrs = getMasonSurfaceAttributes({
    stone: resolvedStone,
    theme: resolvedTheme,
  });
  const popoverLightRef = useCarvedPointerLightRef<HTMLElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  const setPopoverRef = useCallback(
    (node: HTMLElement | null) => {
      popoverLightRef(node);
    },
    [popoverLightRef],
  );

  return (
    <AriaPopover
      {...props}
      ref={setPopoverRef}
      offset={offset}
      {...surfaceAttrs}
      data-slot="popover"
      data-mason-depth="float"
      className={cn(
        'mason-popover z-[100] rounded-[14px] mason-sheet text-mason-ink [contain:layout_style]',
        className,
      )}
    >
      {({ placement }) => {
        const content = typeof children === 'function' ? children({ placement }) : children;
        return (
          <div
            data-slot="popover-body"
            className={cn('mason-overlay-body w-full', motionClassName)}
          >
            {content}
          </div>
        );
      }}
    </AriaPopover>
  );
}
