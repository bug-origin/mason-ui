import { forwardRef } from 'react';
import {
  Button,
  Input,
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
} from 'react-aria-components';
import { Search, X } from 'lucide-react';
import { cn, type SlotClassNames } from '../core';
import {
  CarvedFieldGroup,
  FieldLabel,
  FieldMessages,
  type FieldChromeSlot,
  type FieldPresentation,
} from './FieldParts';

export type SearchFieldSlot = FieldChromeSlot;
export interface SearchFieldProps
  extends Omit<AriaSearchFieldProps, 'children' | 'className'>, FieldPresentation {
  placeholder?: string;
  classNames?: SlotClassNames<FieldChromeSlot>;
}

export const SearchField = forwardRef<HTMLDivElement, SearchFieldProps>(function SearchField(
  {
    label,
    description,
    errorMessage,
    placeholder,
    size,
    classNames,
    className,
    ...props
  },
  ref,
) {
  return (
    <AriaSearchField
      {...props}
      ref={ref}
      data-slot="search-field"
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      className={cn(
        'mason-field mason-search-field flex flex-col gap-1.5',
        classNames?.root,
        className,
      )}
    >
      <FieldLabel label={label} classNames={classNames} />
      <CarvedFieldGroup size={size} isDisabled={props.isDisabled} className={classNames?.group}>
        <Search
          size={15}
          aria-hidden="true"
          className="mason-input-icon inline-flex items-center justify-center shrink-0"
        />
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
          <X size={14} aria-hidden="true" />
        </Button>
      </CarvedFieldGroup>
      <FieldMessages
        description={description}
        errorMessage={errorMessage}
        classNames={classNames}
      />
    </AriaSearchField>
  );
});
