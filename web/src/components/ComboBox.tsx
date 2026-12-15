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
      className={cn(
        'mason-field mason-combo-box flex flex-col gap-1.5',
        classNames?.root,
        className,
      )}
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
          className={cn(
            'mason-input-bare flex-1 min-w-0 h-full border-0 bg-transparent text-mason-ink caret-[var(--mason-caret)] font-mason-sans text-[length:inherit] outline-none placeholder:text-mason-placeholder',
            classNames?.input,
          )}
        />
        <Button
          data-slot="button"
          className={cn(
            'mason-field-action inline-grid place-items-center shrink-0 size-[26px] p-0 rounded-[7px] cursor-pointer',
            classNames?.button,
          )}
        >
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
        className={cn(
          'mason-select-popover mason-combo-popover p-[5px] rounded-[14px] overflow-hidden',
          classNames?.popover,
        )}
      >
        <ListBox
          data-slot="listbox"
          className={cn(
            'mason-select-listbox flex flex-col gap-0.5 overflow-y-auto outline-none',
            classNames?.listbox,
          )}
          renderEmptyState={() => (
            <span
              data-slot="empty"
              className={cn(
                'mason-collection-empty block px-3 py-5 text-mason-muted text-center font-mason-sans text-mason-sm leading-[1.5]',
                classNames?.empty,
              )}
            >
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
