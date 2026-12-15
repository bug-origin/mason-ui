import type { ReactNode } from 'react';
import { FieldError, Group, Label, Text } from 'react-aria-components';
import {
  cn,
  useCarvedPointerLight,
  useMasonSurface,
  type MasonControlSize,
  type SlotClassNames,
} from '../core';

export type FieldChromeSlot =
  'root' | 'label' | 'group' | 'input' | 'button' | 'description' | 'error';

export interface FieldPresentation {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  size?: MasonControlSize;
  className?: string;
}

type MessageClasses = SlotClassNames<'label' | 'description' | 'error'>;

export function FieldLabel({
  label,
  classNames,
}: {
  label?: ReactNode;
  classNames?: MessageClasses;
}) {
  return label != null ? (
    <Label data-slot="label" className={cn('mason-label', classNames?.label)}>
      {label}
    </Label>
  ) : null;
}

export function FieldMessages({
  description,
  errorMessage,
  classNames,
}: Pick<FieldPresentation, 'description' | 'errorMessage'> & { classNames?: MessageClasses }) {
  return (
    <>
      {description != null && (
        <Text
          slot="description"
          data-slot="description"
          className={cn('mason-field-hint', classNames?.description)}
        >
          {description}
        </Text>
      )}
      <FieldError data-slot="error" className={cn('mason-field-error', classNames?.error)}>
        {errorMessage}
      </FieldError>
    </>
  );
}

export function CarvedFieldGroup({
  size,
  isDisabled,
  className,
  children,
  isPicker,
}: Pick<FieldPresentation, 'size' | 'className'> & {
  isDisabled?: boolean;
  children: ReactNode;
  isPicker?: boolean;
}) {
  const { controlSize } = useMasonSurface();
  const density = size ?? controlSize;
  const lightRef = useCarvedPointerLight<HTMLDivElement>({ disabled: isDisabled });
  const attrs = {
    ref: lightRef,
    'data-slot': 'group',
    'data-mason-depth': 'carved',
    'data-mason-control': density,
    className: cn(
      'mason-input-shell mason-field-group',
      density && `mason-control--${density}`,
      className,
    ),
  };
  // Only pickers need React Aria's group ref for popover anchoring.
  return isPicker ? (
    <Group {...attrs} isDisabled={isDisabled}>
      {children}
    </Group>
  ) : (
    <div {...attrs} data-disabled={isDisabled || undefined}>
      {children}
    </div>
  );
}
