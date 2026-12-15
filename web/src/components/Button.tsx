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
  base: 'mason-btn relative inline-flex items-center justify-center gap-[7px] font-mason-sans leading-none whitespace-nowrap no-underline select-none cursor-pointer overflow-hidden',
  variants: {
    variant: {
      primary: 'mason-btn--primary font-semibold',
      stone: 'mason-btn--stone font-semibold',
      secondary: 'mason-btn--secondary font-medium',
      outline: 'mason-btn--outline font-medium',
      tertiary: 'mason-btn--tertiary font-medium',
      ghost: 'mason-btn--ghost font-medium',
      danger: 'mason-btn--danger font-semibold',
      'danger-soft': 'mason-btn--danger-soft font-medium',
    },
    size: {
      sm: 'mason-btn--sm h-mason-sm px-mason-px-sm text-mason-sm rounded-mason-sm',
      md: 'mason-btn--md h-mason-control px-[var(--mason-control-px,var(--mason-px-md))] text-[length:var(--mason-control-fs,var(--mason-fs-md))] rounded-mason-md',
      lg: 'mason-btn--lg h-mason-lg px-mason-px-lg text-mason-lg rounded-mason-md',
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
  compoundVariants: [
    { when: { isIconOnly: true, size: 'sm' }, className: 'w-mason-sm px-0' },
    { when: { isIconOnly: true, size: 'md' }, className: 'w-mason-control px-0' },
    { when: { isIconOnly: true, size: 'lg' }, className: 'w-mason-lg px-0' },
  ],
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
