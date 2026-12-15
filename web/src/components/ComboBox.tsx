import { forwardRef, type ReactNode } from 'react';
import {
  Button,
  ComboBox as AriaComboBox,
  Input,
  ListBox,
  type ComboBoxProps as AriaComboBoxProps,
} from 'react-aria-components';
import { ChevronDown } from 'lucide-react';
import {
  cn,
  MasonOverlayPopover,
  useMasonMessages,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';
import type { SelectOption } from './Field';
import {
  CarvedFieldGroup,
  FieldLabel,
  FieldMessages,
  type FieldChromeSlot,
  type FieldPresentation,
} from './FieldParts';
import { optionRow } from './ListBox';

export type ComboBoxSlot = FieldChromeSlot | 'popover' | 'listbox' | 'item' | 'empty';
export interface ComboBoxProps
  extends
    Omit<AriaComboBoxProps<SelectOption>, 'children' | 'className' | 'items' | 'defaultItems'>,
    FieldPresentation {
  options: readonly SelectOption[];
  placeholder?: string;
  emptyText?: ReactNode;
  stone?: MasonStoneFinish;
  classNames?: SlotClassNames<ComboBoxSlot>;
}

export const ComboBox = forwardRef<HTMLDivElement, ComboBoxProps>(function ComboBox(
  {
    options,
    label,
    description,
    errorMessage,
    placeholder,
    emptyText,
    size,
    stone,
    className,
    classNames,
    ...props
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedEmpty = emptyText ?? messages.comboBoxEmpty;
  return (
    <AriaComboBox
      allowsEmptyCollection
      {...props}
      ref={ref}
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      data-slot="combo-box"
      className={cn('mason-field mason-combo-box', classNames?.root, className)}
    >
      <FieldLabel label={label} classNames={classNames} />
      <CarvedFieldGroup
        isPicker
        size={size}
        isDisabled={props.isDisabled}
        className={classNames?.group}
      >
        <Input
          data-slot="input"
          placeholder={placeholder}
          className={cn('mason-input-bare', classNames?.input)}
        />
        <Button data-slot="button" className={cn('mason-field-action', classNames?.button)}>
          <ChevronDown size={15} aria-hidden="true" />
        </Button>
      </CarvedFieldGroup>
      <FieldMessages
        description={description}
        errorMessage={errorMessage}
        classNames={classNames}
      />
      <MasonOverlayPopover
        stone={stone}
        className={cn('mason-select-popover mason-combo-popover', classNames?.popover)}
      >
        <ListBox
          data-slot="listbox"
          className={cn('mason-select-listbox', classNames?.listbox)}
          renderEmptyState={() => (
            <span data-slot="empty" className={cn('mason-collection-empty', classNames?.empty)}>
              {resolvedEmpty}
            </span>
          )}
        >
          {options.map((option) => optionRow(option, classNames?.item))}
        </ListBox>
      </MasonOverlayPopover>
    </AriaComboBox>
  );
});
