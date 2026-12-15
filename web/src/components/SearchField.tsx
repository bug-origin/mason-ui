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
      className={cn('mason-field mason-search-field', classNames?.root, className)}
    >
      <FieldLabel label={label} classNames={classNames} />
      <CarvedFieldGroup size={size} isDisabled={props.isDisabled} className={classNames?.group}>
        <Search size={15} aria-hidden="true" className="mason-input-icon" />
        <Input
          data-slot="input"
          placeholder={placeholder}
          className={cn('mason-input-bare', classNames?.input)}
        />
        <Button data-slot="button" className={cn('mason-field-action', classNames?.button)}>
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
