import { createContext, forwardRef, useContext } from 'react';
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type ToggleButtonProps as AriaToggleButtonProps,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
} from 'react-aria-components';
import {
  cn,
  mergeRefs,
  useCarvedPointerLight,
  useMasonSurface,
  type MasonControlSize,
} from '../core';
import { buttonVariants } from './Button';

const ToggleGroupContext = createContext(false);

const TOGGLE_ITEM_SIZE_CLASS: Record<MasonControlSize, string> = {
  sm: 'mason-toggle-item--sm h-[calc(var(--mason-h-sm)-4px)] px-2.5 text-mason-sm rounded-[calc(var(--mason-radius-sm)-2px)]',
  md: 'mason-toggle-item--md h-[calc(var(--mason-h-md)-6px)] px-[11px] text-mason-sm rounded-[calc(var(--mason-radius-md)-3px)]',
  lg: 'mason-toggle-item--lg h-[calc(var(--mason-h-lg)-6px)] px-3.5 text-mason-md rounded-[calc(var(--mason-radius-md)-3px)]',
};

export interface ToggleButtonProps extends Omit<AriaToggleButtonProps, 'className'> {
  size?: MasonControlSize;
  isIconOnly?: boolean;
  className?: string;
}

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { size, isIconOnly, className, ...props },
  ref,
) {
  const { controlSize } = useMasonSurface();
  const inGroup = useContext(ToggleGroupContext);
  const resolvedSize = size ?? controlSize ?? 'md';
  const lightRef = useCarvedPointerLight<HTMLButtonElement>({
    restEdge: 'top',
    disabled: Boolean(props.isDisabled) || inGroup,
  });

  if (inGroup) {
    return (
      <AriaToggleButton
        {...props}
        ref={ref}
        data-slot="toggle-button"
        data-size={resolvedSize}
        className={({ isSelected }) =>
          cn(
            'mason-toggle-item relative inline-flex items-center justify-center gap-1.5 font-mason-sans leading-none whitespace-nowrap cursor-pointer select-none outline-none',
            TOGGLE_ITEM_SIZE_CLASS[resolvedSize],
            isIconOnly && 'mason-toggle-item--icon px-0 aspect-square',
            isSelected ? 'is-selected font-semibold' : 'font-medium',
            className,
          )
        }
      />
    );
  }

  return (
    <AriaToggleButton
      {...props}
      ref={mergeRefs(lightRef, ref)}
      data-slot="toggle-button"
      data-mason-depth="raised"
      data-mason-interactive="key"
      className={({ isSelected }) =>
        cn(
          buttonVariants({
            variant: 'secondary',
            size: resolvedSize,
            isIconOnly,
          }),
          'mason-toggle-standalone',
          isSelected && 'is-selected font-semibold',
          className,
        )
      }
    />
  );
});

export interface ToggleButtonGroupProps extends Omit<AriaToggleButtonGroupProps, 'className'> {
  className?: string;
}

export const ToggleButtonGroup = forwardRef<HTMLDivElement, ToggleButtonGroupProps>(
  function ToggleButtonGroup({ className, ...props }, ref) {
    const trackLightRef = useCarvedPointerLight<HTMLDivElement>({
      trackFocus: false,
      restEdge: 'bottom',
      disabled: props.isDisabled,
    });

    return (
      <ToggleGroupContext.Provider value>
        <AriaToggleButtonGroup
          {...props}
          ref={mergeRefs(trackLightRef, ref)}
          data-slot="toggle-button-group"
          data-mason-depth="carved"
          className={cn(
            'mason-toggle-group inline-flex items-stretch flex-wrap gap-[3px] p-[3px] max-w-full rounded-mason-md mason-carved',
            className,
          )}
        />
      </ToggleGroupContext.Provider>
    );
  },
);
