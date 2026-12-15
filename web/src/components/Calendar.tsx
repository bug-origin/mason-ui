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
  /** Renders the monolithic extruded stone card frame around the calendar (default `true`; `false` inside DatePicker popovers). */
  framed?: boolean;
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
      <header
        data-slot="header"
        className={cn(
          'mason-calendar-head flex items-center justify-between gap-2 px-0.5 pt-0.5 pb-2.5 mb-2.5 mason-seam-b',
          classNames?.header,
        )}
      >
        <Heading
          data-slot="heading"
          className={cn(
            'mason-calendar-heading flex-1 m-0 font-mason-display font-semibold text-[14.5px] leading-[1.3] tracking-[-0.02em] text-mason-ink',
            classNames?.heading,
          )}
        />
        <div className="mason-calendar-nav inline-flex items-center gap-[5px] shrink-0">
          <Button
            slot="previous"
            data-slot="previous"
            className={cn(
              'mason-field-action mason-calendar-nav-btn inline-grid place-items-center shrink-0 p-0 rounded-[8px] cursor-pointer',
              classNames?.previous,
            )}
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </Button>
          <Button
            slot="next"
            data-slot="next"
            className={cn(
              'mason-field-action mason-calendar-nav-btn inline-grid place-items-center shrink-0 p-0 rounded-[8px] cursor-pointer',
              classNames?.next,
            )}
          >
            <ChevronRight size={15} aria-hidden="true" />
          </Button>
        </div>
      </header>
      <div
        ref={bedLightRef}
        className="mason-calendar-bed px-[5px] pt-1.5 pb-[5px] rounded-[12px] mason-carved"
      >
        <CalendarGrid
          data-slot="grid"
          className={cn(
            'mason-calendar-grid w-full table-fixed border-collapse border-spacing-0 text-center',
            classNames?.grid,
          )}
        >
          {(date) => (
            <CalendarCell
              date={date}
              data-slot="cell"
              className={cn(
                'mason-calendar-day relative grid place-items-center text-[12.5px] leading-none cursor-pointer outline-none select-none',
                classNames?.cell,
              )}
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
          className={cn(
            'mason-field-error text-[11.5px] text-mason-rose leading-[1.45]',
            classNames?.error,
          )}
        >
          {errorMessage}
        </Text>
      )}
    </>
  );
}

function CalendarInner<T extends DateValue>(
  { classNames, className, errorMessage, framed = true, ...props }: CalendarProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const cardLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: !framed,
  });
  return (
    <AriaCalendar
      {...props}
      ref={mergeRefs(cardLightRef, ref)}
      data-slot="calendar"
      className={cn(
        'mason-calendar relative text-mason-ink font-mason-sans tabular-nums [contain:layout_style]',
        framed
          ? 'w-[min(278px,100%)] max-w-full p-3 rounded-[16px] mason-extruded'
          : 'w-full p-0 border-0 rounded-none bg-transparent shadow-none',
        classNames?.root,
        className,
      )}
    >
      <MonthGrid classNames={classNames} errorMessage={errorMessage} />
    </AriaCalendar>
  );
}

export const Calendar = forwardRef(CalendarInner) as <T extends DateValue = DateValue>(
  props: CalendarProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;

function RangeCalendarInner<T extends DateValue>(
  { classNames, className, errorMessage, framed = true, ...props }: RangeCalendarProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const cardLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: !framed,
  });
  return (
    <AriaRangeCalendar
      {...props}
      ref={mergeRefs(cardLightRef, ref)}
      data-slot="range-calendar"
      className={cn(
        'mason-calendar mason-range-calendar relative text-mason-ink font-mason-sans tabular-nums [contain:layout_style]',
        framed
          ? 'w-[min(278px,100%)] max-w-full p-3 rounded-[16px] mason-extruded'
          : 'w-full p-0 border-0 rounded-none bg-transparent shadow-none',
        classNames?.root,
        className,
      )}
    >
      <MonthGrid classNames={classNames} errorMessage={errorMessage} />
    </AriaRangeCalendar>
  );
}

export const RangeCalendar = forwardRef(RangeCalendarInner) as <T extends DateValue = DateValue>(
  props: RangeCalendarProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;
