import {
  Button,
  Calendar as AriaCalendar,
  RangeCalendar as AriaRangeCalendar,
  CalendarCell,
  CalendarGrid,
  Heading,
  Text,
  type CalendarProps as AriaCalendarProps,
  type RangeCalendarProps as AriaRangeCalendarProps,
  type DateValue,
} from 'react-aria-components';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { forwardRef, type ReactElement, type ReactNode, type Ref } from 'react';
import {
  cn,
  mergeRefs,
  useCarvedPointerLight,
  useCarvedPointerLightRef,
  type SlotClassNames,
} from '../core';

export type CalendarSlot =
  'root' | 'header' | 'heading' | 'previous' | 'next' | 'grid' | 'cell' | 'error';

interface CalendarPresentation {
  className?: string;
  classNames?: SlotClassNames<CalendarSlot>;
  errorMessage?: ReactNode;
}

export interface CalendarProps<T extends DateValue = DateValue>
  extends
    Omit<AriaCalendarProps<T>, 'children' | 'className' | 'visibleDuration'>,
    CalendarPresentation {}
export interface RangeCalendarProps<T extends DateValue = DateValue>
  extends
    Omit<AriaRangeCalendarProps<T>, 'children' | 'className' | 'visibleDuration'>,
    CalendarPresentation {}

function MonthGrid({ classNames, errorMessage }: CalendarPresentation) {
  const bedLightRef = useCarvedPointerLight<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'bottom',
  });
  return (
    <>
      <header data-slot="header" className={cn('mason-calendar-head', classNames?.header)}>
        <Heading
          data-slot="heading"
          className={cn('mason-calendar-heading', classNames?.heading)}
        />
        <div className="mason-calendar-nav">
          <Button
            slot="previous"
            data-slot="previous"
            className={cn('mason-field-action mason-calendar-nav-btn', classNames?.previous)}
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </Button>
          <Button
            slot="next"
            data-slot="next"
            className={cn('mason-field-action mason-calendar-nav-btn', classNames?.next)}
          >
            <ChevronRight size={15} aria-hidden="true" />
          </Button>
        </div>
      </header>
      <div ref={bedLightRef} className="mason-calendar-bed">
        <CalendarGrid data-slot="grid" className={cn('mason-calendar-grid', classNames?.grid)}>
          {(date) => (
            <CalendarCell
              date={date}
              data-slot="cell"
              className={cn('mason-calendar-day', classNames?.cell)}
            >
              {({ formattedDate }) => <span>{formattedDate}</span>}
            </CalendarCell>
          )}
        </CalendarGrid>
      </div>
      {errorMessage && (
        <Text
          slot="errorMessage"
          data-slot="error"
          className={cn('mason-field-error', classNames?.error)}
        >
          {errorMessage}
        </Text>
      )}
    </>
  );
}

function CalendarInner<T extends DateValue>(
  { classNames, className, errorMessage, ...props }: CalendarProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const cardLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  return (
    <AriaCalendar
      {...props}
      ref={mergeRefs(cardLightRef, ref)}
      data-slot="calendar"
      className={cn('mason-calendar', classNames?.root, className)}
    >
      <MonthGrid classNames={classNames} errorMessage={errorMessage} />
    </AriaCalendar>
  );
}

export const Calendar = forwardRef(CalendarInner) as <T extends DateValue = DateValue>(
  props: CalendarProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;

function RangeCalendarInner<T extends DateValue>(
  { classNames, className, errorMessage, ...props }: RangeCalendarProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const cardLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  return (
    <AriaRangeCalendar
      {...props}
      ref={mergeRefs(cardLightRef, ref)}
      data-slot="range-calendar"
      className={cn('mason-calendar mason-range-calendar', classNames?.root, className)}
    >
      <MonthGrid classNames={classNames} errorMessage={errorMessage} />
    </AriaRangeCalendar>
  );
}

export const RangeCalendar = forwardRef(RangeCalendarInner) as <T extends DateValue = DateValue>(
  props: RangeCalendarProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
