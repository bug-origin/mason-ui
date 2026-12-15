import { forwardRef, type ReactNode } from 'react';
import {
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from 'react-aria-components';
import { cn, type SlotClassNames } from '../core';
import { FieldLabel, FieldMessages, type FieldPresentation } from './FieldParts';

export type CheckboxGroupSlot = 'root' | 'label' | 'items' | 'description' | 'error';
export interface CheckboxGroupProps
  extends Omit<AriaCheckboxGroupProps, 'children' | 'className'>, Omit<FieldPresentation, 'size'> {
  children: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  classNames?: SlotClassNames<CheckboxGroupSlot>;
}

export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  {
    label,
    description,
    errorMessage,
    children,
    orientation = 'vertical',
    classNames,
    className,
    ...props
  },
  ref,
) {
  return (
    <AriaCheckboxGroup
      {...props}
      ref={ref}
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      data-slot="checkbox-group"
      className={cn('mason-field', classNames?.root, className)}
    >
      <FieldLabel label={label} classNames={classNames} />
      <div
        data-slot="items"
        data-orientation={orientation}
        className={cn('mason-checkbox-items', classNames?.items)}
      >
        {children}
      </div>
      <FieldMessages
        description={description}
        errorMessage={errorMessage}
        classNames={classNames}
      />
    </AriaCheckboxGroup>
  );
});
