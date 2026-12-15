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
            'mason-toggle-item',
            `mason-toggle-item--${resolvedSize}`,
            isIconOnly && 'mason-toggle-item--icon',
            isSelected && 'is-selected',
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
          isSelected && 'is-selected',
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
          className={cn('mason-toggle-group', className)}
        />
      </ToggleGroupContext.Provider>
    );
  },
);
