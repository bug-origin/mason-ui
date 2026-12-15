import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Checkbox, CheckboxGroup } from '@mason-ui/react/controls';
import { DateField } from '@mason-ui/react/dates';
import { ProgressCircle } from '@mason-ui/react/feedback';
import { SearchField } from '@mason-ui/react/field';
import { Table } from '@mason-ui/react/collections';

it('renders progress against the supplied range and omits a percentage while waiting', () => {
  const known = renderToStaticMarkup(
    h(ProgressCircle, { label: '加工', minValue: 20, maxValue: 40, value: 30 }),
  );
  expect(known).toContain('aria-valuenow="30"');
  expect(known).toContain('aria-valuetext="50%"');
  expect(known).toContain('stroke-dashoffset="50"');
  const unknown = renderToStaticMarkup(
    h(ProgressCircle, { 'aria-label': '等待', isIndeterminate: true }),
  );
  expect(unknown).not.toContain('aria-valuenow');
  expect(unknown).not.toContain('data-slot="value"');
});

it('keeps native names, disabled states and validation messages on server-rendered fields', () => {
  const field = renderToStaticMarkup(
    h(DateField, { label: '检验日期', name: 'inspection', errorMessage: '请选择日期' }),
  );
  expect(field).toContain('name="inspection"');
  const errorId = field.match(/<[^>]*data-slot="error"[^>]*>/)?.[0].match(/\bid="([^"]+)"/)?.[1];
  expect(errorId).toBeTruthy();
  expect(field).toMatch(new RegExp(`aria-describedby="[^"]*${errorId}[^"]*"`));
  expect(field).toContain('aria-invalid="true"');
  const search = renderToStaticMarkup(
    h(SearchField, { label: '搜索', isDisabled: true, name: 'query', defaultValue: '石' }),
  );
  const input = search.match(/<input[^>]+>/)?.[0];
  expect(input).toContain('disabled=""');
  expect(input).toContain('name="query"');
  expect(input).toContain('value="石"');
  const group = renderToStaticMarkup(
    h(CheckboxGroup, {
      label: '检验项目',
      name: 'checks',
      defaultValue: ['edge'],
      children: h(Checkbox, { value: 'edge', label: '倒角' }),
    }),
  );
  expect(group.match(/<input[^>]+>/)?.[0]).toMatch(/name="checks"[^>]+checked=""/);
});

it('sorts a table before hydration without rearranging the caller’s data', () => {
  const rows = Object.freeze([
    { id: 'A', size: 20 },
    { id: 'B', size: 2 },
  ]);
  const html = renderToStaticMarkup(
    h(Table<(typeof rows)[number]>, {
      'aria-label': '样本',
      rows,
      sortDescriptor: { column: 'size', direction: 'ascending' },
      columns: [
        {
          id: 'size',
          label: '厚度',
          sortValue: (row) => row.size,
          render: (row) => `${row.size} mm`,
        },
      ],
    }),
  );
  expect(html).toContain('aria-sort="ascending"');
  expect(html).toMatch(/>2 mm<[\s\S]*>20 mm</);
  expect(rows[0].id).toBe('A');
});
