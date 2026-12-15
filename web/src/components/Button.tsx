import { forwardRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from 'react-aria-components';
import { LoaderCircle } from 'lucide-react';
import { cn, createVariants, mergeRefs, useCarvedPointerLight } from '../core';

export type MasonButtonVariant =
  | 'primary'
  | 'stone'
  | 'secondary'
  | 'outline'
  | 'tertiary'
  | 'ghost'
  | 'danger'
  | 'danger-soft';

export type MasonButtonSize = 'sm' | 'md' | 'lg';

export const buttonVariants = createVariants({
  base: 'mason-btn',
  variants: {
    variant: {
      primary: 'mason-btn--primary',
      stone: 'mason-btn--stone',
      secondary: 'mason-btn--secondary',
      outline: 'mason-btn--outline',
      tertiary: 'mason-btn--tertiary',
      ghost: 'mason-btn--ghost',
      danger: 'mason-btn--danger',
      'danger-soft': 'mason-btn--danger-soft',
    },
    size: {
      sm: 'mason-btn--sm',
      md: 'mason-btn--md',
      lg: 'mason-btn--lg',
    },
    isIconOnly: {
      true: 'mason-btn--icon',
      false: '',
    },
    isPending: {
      true: 'mason-btn--pending',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'secondary',
    size: 'md',
    isIconOnly: false,
    isPending: false,
  },
});

const BUTTON_DEPTH_MAP: Record<MasonButtonVariant, 'raised' | 'flush'> = {
  primary: 'raised',
  stone: 'raised',
  secondary: 'raised',
  danger: 'raised',
  'danger-soft': 'raised',
  outline: 'flush',
  tertiary: 'flush',
  ghost: 'flush',
};

export interface ButtonProps extends Omit<AriaButtonProps, 'className' | 'children'> {
  variant?: MasonButtonVariant;
  size?: MasonButtonSize;
  isIconOnly?: boolean;
  isPending?: boolean;
  className?: string;
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    isIconOnly = false,
    isPending = false,
    isDisabled,
    className,
    children,
    ...props
  },
  ref,
) {
  const disabled = Boolean(isDisabled || isPending);
  const lightRef = useCarvedPointerLight<HTMLButtonElement>({
    disabled,
    trackFocus: false,
    directional: true,
  });

  const classes = buttonVariants({
    variant,
    size,
    isIconOnly,
    isPending,
    className,
  });

  return (
    <AriaButton
      {...props}
      ref={mergeRefs(lightRef, ref)}
      isDisabled={disabled}
      isPending={isPending}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-mason-depth={BUTTON_DEPTH_MAP[variant]}
      data-mason-interactive="key"
      className={classes}
    >
      {isPending && (
        <LoaderCircle
          size={size === 'sm' ? 13 : 15}
          data-slot="spinner"
          className="mason-spin mason-btn-spinner"
          aria-hidden="true"
        />
      )}
      {children}
    </AriaButton>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, 'isIconOnly' | 'aria-label'> {
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, variant = 'ghost', size = 'sm', className, children, ...props },
  ref,
) {
  return (
    <Button
      {...props}
      ref={ref}
      variant={variant}
      size={size}
      isIconOnly
      aria-label={label}
      className={cn('mason-icon-btn', className)}
    >
      {children}
    </Button>
  );
});
