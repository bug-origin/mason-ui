import {
  forwardRef,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  Cell,
  Column,
  Row,
  Table as AriaTable,
  TableBody,
  TableHeader,
  useLocale,
  type Key,
  type SortDescriptor,
  type TableProps as AriaTableProps,
} from 'react-aria-components';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import {
  cn,
  mergeRefs,
  useCarvedPointerLightRef,
  useMasonMessages,
  type SlotClassNames,
} from '../core';

export interface TableColumn<T> {
  id: string;
  label: string;
  render: (row: T) => ReactNode;
  /** A numeric or localized text sort key. Omitting this keeps a column unsortable. */
  sortValue?: (row: T) => number | string;
  align?: 'start' | 'end';
  isRowHeader?: boolean;
}

export type TableSlot = 'root' | 'table' | 'header' | 'column' | 'body' | 'row' | 'cell' | 'empty';
export interface TableProps<T extends { id: Key }> extends Omit<
  AriaTableProps,
  'children' | 'className'
> {
  columns: readonly TableColumn<T>[];
  rows: readonly T[];
  defaultSortDescriptor?: SortDescriptor;
  emptyText?: ReactNode;
  className?: string;
  classNames?: SlotClassNames<TableSlot>;
}

function TableInner<T extends { id: Key }>(
  {
    columns,
    rows,
    emptyText,
    defaultSortDescriptor,
    sortDescriptor,
    onSortChange,
    className,
    classNames,
    ...props
  }: TableProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const messages = useMasonMessages();
  const resolvedEmpty = emptyText ?? messages.tableEmpty;
  const { locale } = useLocale();
  const collator = useMemo(
    () => new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }),
    [locale],
  );
  const [localSort, setLocalSort] = useState(defaultSortDescriptor);
  const sort = sortDescriptor ?? localSort;
  const sortedRows = useMemo(() => {
    const sortValue = columns.find((column) => column.id === sort?.column)?.sortValue;
    if (!sort || !sortValue) return rows;
    const direction = sort.direction === 'descending' ? -1 : 1;
    return [...rows].sort((a, b) => {
      const left = sortValue(a);
      const right = sortValue(b);
      const delta =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : collator.compare(String(left), String(right));
      return delta * direction;
    });
  }, [columns, rows, sort, collator]);
  const hasRowHeader = columns.some((column) => column.isRowHeader);
  const tableLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  return (
    <div
      ref={mergeRefs(tableLightRef, ref)}
      data-slot="table-container"
      data-mason-depth="raised"
      className={cn('mason-table-container', classNames?.root, className)}
    >
      <AriaTable
        {...props}
        data-slot="table"
        className={cn('mason-data-table', classNames?.table)}
        sortDescriptor={sort}
        onSortChange={(next) => {
          if (sortDescriptor === undefined) setLocalSort(next);
          onSortChange?.(next);
        }}
      >
        <TableHeader data-slot="header" className={classNames?.header}>
          {columns.map((column, index) => (
            <Column
              key={column.id}
              id={column.id}
              textValue={column.label}
              allowsSorting={Boolean(column.sortValue)}
              isRowHeader={column.isRowHeader || (!hasRowHeader && index === 0)}
              data-slot="column"
              data-align={column.align}
              className={cn('mason-table-column', classNames?.column)}
            >
              {({ sortDirection }) => {
                const Icon =
                  sortDirection === 'ascending'
                    ? ArrowUp
                    : sortDirection === 'descending'
                      ? ArrowDown
                      : ChevronsUpDown;
                return (
                  <span className="mason-table-column-label">
                    {column.label}
                    {column.sortValue && (
                      <Icon size={12} className="mason-table-sort-icon" aria-hidden="true" />
                    )}
                  </span>
                );
              }}
            </Column>
          ))}
        </TableHeader>
        <TableBody
          data-slot="body"
          className={classNames?.body}
          items={sortedRows}
          dependencies={[columns, classNames]}
          renderEmptyState={() => (
            <span data-slot="empty" className={cn('mason-collection-empty', classNames?.empty)}>
              {resolvedEmpty}
            </span>
          )}
        >
          {(row) => (
            <Row id={row.id} data-slot="row" className={cn('mason-table-row', classNames?.row)}>
              {columns.map((column) => (
                <Cell
                  key={column.id}
                  data-slot="cell"
                  data-align={column.align}
                  className={cn('mason-table-cell', classNames?.cell)}
                >
                  {column.render(row)}
                </Cell>
              ))}
            </Row>
          )}
        </TableBody>
      </AriaTable>
    </div>
  );
}

export const Table = forwardRef(TableInner) as <T extends { id: Key }>(
  props: TableProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
