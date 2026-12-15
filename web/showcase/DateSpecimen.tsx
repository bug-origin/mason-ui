import { useState } from 'react';
import { getLocalTimeZone, Time, today, type CalendarDate } from '@internationalized/date';
import { Calendar, DateField, DatePicker, DateRangePicker, RangeCalendar, TimeField } from '../src';

const studioToday = () => today(getLocalTimeZone());

function InspectionDate() {
  const [date, setDate] = useState<CalendarDate | null>(studioToday);
  return (
    <div className="ms-demo-date-stack">
      <Calendar aria-label="检验日历" value={date} onChange={setDate} />
      <DateField label="检验日期" value={date} onChange={setDate} />
    </div>
  );
}

function BookingRange() {
  const [range, setRange] = useState<{ start: CalendarDate; end: CalendarDate } | null>(() => {
    const start = studioToday().set({ day: 8 });
    return { start, end: start.add({ days: 5 }) };
  });
  return (
    <div className="ms-demo-date-stack">
      <RangeCalendar aria-label="工位排期" value={range} onChange={setRange} />
      <DateRangePicker label="占用区间" value={range} onChange={setRange} />
    </div>
  );
}

export default function DateSpecimen({ kind }: { kind: 'date' | 'range' | 'appointment' }) {
  if (kind === 'date') return <InspectionDate />;
  if (kind === 'range') return <BookingRange />;
  return (
    <div className="ms-demo-date-stack">
      <DatePicker label="看样日期" defaultValue={studioToday()} />
      <TimeField label="到访时间" defaultValue={new Time(9, 30)} hourCycle={24} />
    </div>
  );
}
