import { expect, test, type Locator, type Page } from '@playwright/test';

async function enterGallery(page: Page, stone: 'basalt' | 'limestone' = 'basalt') {
  await page.goto('/');
  if (stone === 'limestone') await page.getByRole('tab', { name: '精磨白石' }).click();
  await page.getByRole('button', { name: '直接进入组件库' }).click();
  await expect(page.getByRole('region', { name: '组件展厅' })).toBeVisible();
}

function day(calendar: Locator, value: number) {
  return calendar
    .locator('[data-slot="cell"]:not([data-outside-month])')
    .filter({ hasText: new RegExp(`^${value}$`) });
}

test('editable picker filters, announces an empty result, skips disabled choices and keeps its material', async ({
  page,
}) => {
  await enterGallery(page, 'limestone');
  await page.getByRole('searchbox', { name: '查找组件' }).fill('ComboBox');
  const input = page.getByRole('combobox', { name: '表面处理' });
  await input.fill('不存在');
  const popover = page.locator('.mason-combo-popover');
  await expect(popover).toHaveAttribute('data-mason-stone', 'limestone');
  await expect(popover.getByText('没有匹配项')).toBeVisible();
  await input.fill('磨');
  await expect(popover.getByRole('option')).toHaveCount(1);
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(input).toHaveValue('细磨');
  await expect(popover).toHaveCount(0);
  await page.locator('.mason-combo-box [data-slot="button"]').click();
  await expect(popover.getByRole('option', { name: '火烧' })).toBeDisabled();
  await input.press('End');
  await input.press('Escape');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('细磨');
});

test('table sorts numeric values and search clears without losing the sort', async ({ page }) => {
  await enterGallery(page);
  await page.getByRole('radio', { name: '列表数据' }).click();
  const table = page.getByRole('grid', { name: '石样档案' });
  const header = table.getByRole('columnheader', { name: '厚度' });
  await header.click();
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  await expect(table.getByRole('rowheader')).toHaveText(['石灰岩', '玄武岩', '板岩']);
  await header.press('Enter');
  await expect(table.getByRole('rowheader')).toHaveText(['板岩', '玄武岩', '石灰岩']);
  const field = page.getByRole('searchbox', { name: '查找石样' });
  await field.fill('li-12');
  await expect(table.getByRole('rowheader')).toHaveText(['石灰岩']);
  await field.fill('chert');
  await expect(table.getByText('没有匹配的石样')).toBeVisible();
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(table.getByRole('rowheader')).toHaveText(['板岩', '玄武岩', '石灰岩']);
});

test('list multi-selection and the avatar overflow work by keyboard', async ({ page }) => {
  await enterGallery(page);
  await page.getByRole('radio', { name: '列表数据' }).click();
  const list = page.getByRole('listbox', { name: '交付文件' });
  const drawing = list.getByRole('option', { name: '加工图纸' });
  const texture = list.getByRole('option', { name: '材质贴图' });
  await expect(drawing).toHaveAttribute('aria-selected', 'true');
  await drawing.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(texture).toHaveAttribute('aria-selected', 'true');
  await expect(drawing).toHaveAttribute('aria-selected', 'true');
  const more = page.getByRole('button', { name: '另有 2 位成员' });
  await more.press('Enter');
  const dialog = page.getByRole('dialog', { name: '另有 2 位成员' });
  await expect(dialog.getByRole('list')).toMatchAriaSnapshot(`
    - list:
      - listitem: 顾青
      - listitem: 白予
  `);
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
});

test('calendar selection and segmented editing stay synchronized across a month boundary', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-05-15T12:00:00Z'));
  await enterGallery(page);
  await page.getByRole('radio', { name: '日期时间' }).click();
  const example = page.getByRole('article', { name: 'Calendar & DateField', exact: true });
  const calendar = example.getByRole('grid');
  const dayInput = example.getByRole('spinbutton', { name: /^日,/ });
  await day(calendar, 30).click();
  await expect(dayInput).toHaveAttribute('aria-valuenow', '30');
  await dayInput.press('ArrowUp');
  await expect(day(calendar, 31)).toHaveAttribute('data-selected', 'true');
  await day(calendar, 31).press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(example.getByRole('spinbutton', { name: /^月,/ })).toHaveAttribute(
    'aria-valuenow',
    '6',
  );
  await expect(dayInput).toHaveAttribute('aria-valuenow', '1');
});

test.describe('touch', () => {
  test.use({ viewport: { width: 320, height: 720 }, hasTouch: true, isMobile: true });

  test('range picker supports cross-month selection on a narrow touch viewport', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2026-05-15T12:00:00Z'));
    await enterGallery(page, 'limestone');
    await page.locator('.ms-gallery-category-select [data-slot="trigger"]').tap();
    await page.getByRole('option', { name: '日期时间' }).tap();
    const example = page.getByRole('article', { name: 'RangeCalendar & DateRangePicker' });
    const gridBounds = await page.locator('.ms-grid').boundingBox();
    const cardBounds = await example.boundingBox();
    expect(cardBounds!.width).toBeLessThanOrEqual(gridBounds!.width);
    const picker = example.locator('[data-slot="date-range-picker"]');
    await picker.getByRole('button').tap();
    const dialog = page.getByRole('dialog');
    await expect(page.locator('.mason-date-popover')).toHaveAttribute('data-mason-theme', 'light');
    const bounds = await dialog.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
    await day(dialog, 29).tap();
    await dialog.locator('[data-slot="next"]').tap();
    await day(dialog, 3).tap();
    await expect(dialog).toHaveCount(0);
    const start = picker.locator('[slot="start"]');
    const end = picker.locator('[slot="end"]');
    await expect(start.locator('[data-type="day"]')).toHaveAttribute('aria-valuenow', '29');
    await expect(end.locator('[data-type="month"]')).toHaveAttribute('aria-valuenow', '6');
    await expect(end.locator('[data-type="day"]')).toHaveAttribute('aria-valuenow', '3');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

test('single date popup restores focus and time segments are editable', async ({ page }) => {
  await enterGallery(page);
  await page.getByRole('radio', { name: '日期时间' }).click();
  const example = page.getByRole('article', { name: 'DatePicker & TimeField', exact: true });
  const trigger = example.getByRole('button');
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await day(dialog, 17).press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(example.locator('[data-type="day"]')).toHaveAttribute('aria-valuenow', '17');
  await trigger.press('Enter');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  const minute = example.locator('[data-type="minute"]');
  await minute.press('ArrowUp');
  await expect(minute).toHaveAttribute('aria-valuenow', '31');
});

test('grouped controls retain independent values and progress follows the slider', async ({
  page,
}) => {
  await enterGallery(page);
  const search = page.getByRole('searchbox', { name: '查找组件' });
  await search.fill('CheckboxGroup');
  const edge = page.getByRole('checkbox', { name: '边缘倒角' });
  const gloss = page.getByRole('checkbox', { name: '光泽一致性' });
  await gloss.press('Space');
  await expect(gloss).toBeChecked();
  await expect(edge).toBeChecked();
  await search.fill('ToggleButton');
  const outline = page.getByRole('button', { name: '轮廓' });
  await outline.press('Space');
  await expect(outline).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '网格' })).toHaveAttribute('aria-pressed', 'true');
  await search.fill('ProgressCircle');
  const progress = page.getByRole('progressbar', { name: '打磨进度' });
  await page.getByRole('slider', { name: '打磨完成度' }).press('ArrowRight');
  await expect(progress).toHaveAttribute('aria-valuenow', '69');
});
