import { forwardRef, useId, type ReactNode } from 'react';
import {
  ListBox as AriaListBox,
  type ListBoxProps as AriaListBoxProps,
} from 'react-aria-components';
import {
  cn,
  useCarvedPointerLight,
  useMasonMessages,
  type SlotClassNames,
} from '../core';
import { SelectItem, type SelectOption } from './Field';

export type ListBoxSlot = 'root' | 'label' | 'listbox' | 'item' | 'empty';
export interface ListBoxProps extends Omit<
  AriaListBoxProps<SelectOption>,
  'children' | 'className' | 'items' | 'renderEmptyState'
> {
  options: readonly SelectOption[];
  label?: ReactNode;
  emptyText?: ReactNode;
  className?: string;
  classNames?: SlotClassNames<ListBoxSlot>;
}

/** Shared by the standalone list and the editable picker, including typeahead text and disabled rows. */
export function optionRow(option: SelectOption, itemClass?: string, showCheck = true) {
  return (
    <SelectItem
      key={option.value}
      id={option.value}
      textValue={option.label}
      description={option.description}
      icon={option.icon}
      badge={option.badge}
      isDisabled={option.disabled}
      className={itemClass}
      showCheck={showCheck}
    >
      {option.label}
    </SelectItem>
  );
}

export const ListBox = forwardRef<HTMLDivElement, ListBoxProps>(function ListBox(
  {
    options = [],
    label,
    emptyText,
    selectionMode = 'single',
    classNames,
    className,
    ...props
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedEmpty = emptyText ?? messages.listBoxEmpty;
  const labelId = useId();
  const trayLightRef = useCarvedPointerLight<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'bottom',
  });
  return (
    <div ref={ref} data-slot="list-box" className={cn('mason-field', classNames?.root, className)}>
      {label != null && (
        <span id={labelId} data-slot="label" className={cn('mason-label', classNames?.label)}>
          {label}
        </span>
      )}
      <AriaListBox
        {...props}
        ref={trayLightRef}
        aria-labelledby={props['aria-labelledby'] ?? (label != null ? labelId : undefined)}
        data-slot="listbox"
        data-mason-depth="carved"
        selectionMode={selectionMode}
        className={cn('mason-select-listbox mason-list-box', classNames?.listbox)}
        renderEmptyState={() => (
          <span data-slot="empty" className={cn('mason-collection-empty', classNames?.empty)}>
            {resolvedEmpty}
          </span>
        )}
      >
        {options.map((option) => optionRow(option, classNames?.item, selectionMode !== 'none'))}
      </AriaListBox>
    </div>
  );
});
