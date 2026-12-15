import { forwardRef, type ReactElement, type Ref } from 'react';
import {
  Button,
  DateField as AriaDateField,
  DateInput,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateSegment,
  Dialog,
  TimeField as AriaTimeField,
  type DateFieldProps as AriaDateFieldProps,
  type DatePickerProps as AriaDatePickerProps,
  type DateRangePickerProps as AriaDateRangePickerProps,
  type TimeFieldProps as AriaTimeFieldProps,
  type DateValue,
  type TimeValue,
} from 'react-aria-components';
import { CalendarDays, Clock3 } from 'lucide-react';
import { cn, MasonOverlayPopover, type MasonStoneFinish, type SlotClassNames } from '../core';
import { Calendar, RangeCalendar } from './Calendar';
import {
  CarvedFieldGroup,
  FieldLabel,
  FieldMessages,
  type FieldChromeSlot,
  type FieldPresentation,
} from './FieldParts';

export type DateFieldSlot = FieldChromeSlot | 'segment';
export type DatePickerSlot = DateFieldSlot | 'popover' | 'calendar';
interface DateFieldPresentation extends FieldPresentation {
  classNames?: SlotClassNames<DateFieldSlot>;
}
interface DatePickerPresentation extends DateFieldPresentation {
  classNames?: SlotClassNames<DatePickerSlot>;
  stone?: MasonStoneFinish;
}

export interface DateFieldProps<T extends DateValue = DateValue>
  extends Omit<AriaDateFieldProps<T>, 'children' | 'className'>, DateFieldPresentation {}
export interface TimeFieldProps<T extends TimeValue = TimeValue>
  extends Omit<AriaTimeFieldProps<T>, 'children' | 'className'>, DateFieldPresentation {}
export interface DatePickerProps<T extends DateValue = DateValue>
  extends Omit<AriaDatePickerProps<T>, 'children' | 'className'>, DatePickerPresentation {}
export interface DateRangePickerProps<T extends DateValue = DateValue>
  extends Omit<AriaDateRangePickerProps<T>, 'children' | 'className'>, DatePickerPresentation {}

function Segments({
  slot,
  classNames,
}: {
  slot?: 'start' | 'end';
  classNames?: SlotClassNames<DateFieldSlot>;
}) {
  return (
    <DateInput
      slot={slot}
      data-slot="input"
      className={cn(
        'mason-date-segments flex items-center flex-wrap min-w-0 tabular-nums leading-[1.55]',
        classNames?.input,
      )}
    >
      {(segment) => (
        <DateSegment
          segment={segment}
          data-slot="segment"
          className={cn('mason-date-segment rounded-[5px] px-[2.5px] py-px outline-none', classNames?.segment)}
        />
      )}
    </DateInput>
  );
}

function DateControl({
  kind,
  label,
  description,
  errorMessage,
  size,
  isDisabled,
  stone,
  classNames,
}: DatePickerPresentation & { kind: 'date' | 'time' | 'picker' | 'range'; isDisabled?: boolean }) {
  const picker = kind === 'picker' || kind === 'range';
  return (
    <>
      <FieldLabel label={label} classNames={classNames} />
      <CarvedFieldGroup
        isPicker={picker}
        isDisabled={isDisabled}
        size={size}
        className={cn(
          'mason-date-group min-w-0 h-auto min-h-mason-control py-1 gap-2',
          classNames?.group,
        )}
      >
        {!picker &&
          (kind === 'time' ? (
            <Clock3
              size={15}
              className="mason-input-icon inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            />
          ) : (
            <CalendarDays
              size={15}
              className="mason-input-icon inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            />
          ))}
        {kind === 'range' ? (
          <div className="mason-date-range-inputs flex items-center flex-wrap flex-1 min-w-0 gap-x-[5px] gap-y-0.5">
            <Segments slot="start" classNames={classNames} />
            <span aria-hidden="true" className="mason-date-range-divider text-mason-muted font-medium">
              –
            </span>
            <Segments slot="end" classNames={classNames} />
          </div>
        ) : (
          <Segments classNames={classNames} />
        )}
        {picker && (
          <Button
            data-slot="button"
            className={cn(
              'mason-field-action inline-grid place-items-center shrink-0 size-[26px] p-0 rounded-[7px] cursor-pointer ms-auto',
              classNames?.button,
            )}
          >
            <CalendarDays size={15} aria-hidden="true" />
          </Button>
        )}
      </CarvedFieldGroup>
      <FieldMessages
        description={description}
        errorMessage={errorMessage}
        classNames={classNames}
      />
      {picker && (
        <MasonOverlayPopover
          stone={stone}
          placement="bottom start"
          className={cn(
            'mason-date-popover p-3 w-[min(292px,calc(100vw-20px))] max-w-[calc(100vw-16px)] overflow-y-auto',
            classNames?.popover,
          )}
        >
          <Dialog className="mason-date-dialog outline-none">
            {kind === 'range' ? (
              <RangeCalendar framed={false} className={classNames?.calendar} />
            ) : (
              <Calendar framed={false} className={classNames?.calendar} />
            )}
          </Dialog>
        </MasonOverlayPopover>
      )}
    </>
  );
}

function DateFieldInner<T extends DateValue>(
  { label, description, errorMessage, className, classNames, size, ...props }: DateFieldProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  return (
    <AriaDateField
      {...props}
      ref={ref}
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      data-slot="date-field"
      className={cn('mason-field mason-date-field flex flex-col gap-1.5', classNames?.root, className)}
    >
      <DateControl
        kind="date"
        label={label}
        description={description}
        errorMessage={errorMessage}
        size={size}
        classNames={classNames}
        isDisabled={props.isDisabled}
      />
    </AriaDateField>
  );
}

export const DateField = forwardRef(DateFieldInner) as <T extends DateValue = DateValue>(
  props: DateFieldProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;

function TimeFieldInner<T extends TimeValue>(
  { label, description, errorMessage, className, classNames, size, ...props }: TimeFieldProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  return (
    <AriaTimeField
      {...props}
      ref={ref}
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      data-slot="time-field"
      className={cn('mason-field mason-time-field flex flex-col gap-1.5', classNames?.root, className)}
    >
      <DateControl
        kind="time"
        label={label}
        description={description}
        errorMessage={errorMessage}
        size={size}
        classNames={classNames}
        isDisabled={props.isDisabled}
      />
    </AriaTimeField>
  );
}

export const TimeField = forwardRef(TimeFieldInner) as <T extends TimeValue = TimeValue>(
  props: TimeFieldProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;

function DatePickerInner<T extends DateValue>(
  {
    label,
    description,
    errorMessage,
    className,
    classNames,
    size,
    stone,
    ...props
  }: DatePickerProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  return (
    <AriaDatePicker
      {...props}
      ref={ref}
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      data-slot="date-picker"
      className={cn('mason-field mason-date-picker flex flex-col gap-1.5', classNames?.root, className)}
    >
      <DateControl
        kind="picker"
        label={label}
        description={description}
        errorMessage={errorMessage}
        size={size}
        stone={stone}
        classNames={classNames}
        isDisabled={props.isDisabled}
      />
    </AriaDatePicker>
  );
}

export const DatePicker = forwardRef(DatePickerInner) as <T extends DateValue = DateValue>(
  props: DatePickerProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;

function DateRangePickerInner<T extends DateValue>(
  {
    label,
    description,
    errorMessage,
    className,
    classNames,
    size,
    stone,
    ...props
  }: DateRangePickerProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  return (
    <AriaDateRangePicker
      {...props}
      ref={ref}
      isInvalid={props.isInvalid ?? (errorMessage ? true : undefined)}
      data-slot="date-range-picker"
      className={cn('mason-field mason-date-range-picker flex flex-col gap-1.5', classNames?.root, className)}
    >
      <DateControl
        kind="range"
        label={label}
        description={description}
        errorMessage={errorMessage}
        size={size}
        stone={stone}
        classNames={classNames}
        isDisabled={props.isDisabled}
      />
    </AriaDateRangePicker>
  );
}

export const DateRangePicker = forwardRef(DateRangePickerInner) as <T extends DateValue = DateValue>(
  props: DateRangePickerProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
