import { expect, test, type Page } from '@playwright/test';

async function enterGallery(page: Page, stone: 'basalt' | 'limestone' = 'basalt') {
  await page.goto('/');
  if (stone === 'limestone') {
    await page.getByRole('tab', { name: '精磨白石' }).click();
  }
  await page.getByRole('button', { name: '直接进入组件库' }).click();
  await expect(page.getByRole('region', { name: '组件展厅' })).toBeVisible();
}

test('zero console errors or page errors across all gallery categories in both Basalt Dark and Limestone Light', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  await enterGallery(page, 'basalt');

  // Walk through every category tab via the radio group
  const radios = page.locator('.ms-gallery-categories [role="radio"]');
  const radioCount = await radios.count();
  expect(radioCount).toBeGreaterThanOrEqual(5);
  for (let i = 0; i < radioCount; i += 1) {
    await radios.nth(i).click();
  }
  await radios.first().click();

  // Toggle appearance via top-bar ThemeToggle (updates <meta name="color-scheme">) and walk through again
  const colorSchemeMeta = page.locator('meta[name="color-scheme"]');
  const initialScheme = await colorSchemeMeta.getAttribute('content');
  await page.locator('.ms-topbar .mason-theme-toggle').click();
  await expect(colorSchemeMeta).not.toHaveAttribute('content', initialScheme ?? '');
  for (let i = 0; i < radioCount; i += 1) {
    await radios.nth(i).click();
  }

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('RTL direction renders with zero horizontal overflow and mirrored calendar navigation', async ({
  page,
}) => {
  await enterGallery(page, 'basalt');
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
  });

  // Verify gallery has zero horizontal overflow under RTL
  const overflowAll = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflowAll).toBeLessThanOrEqual(1);

  // Switch to Date & Time category and confirm Calendar + SelectField behave cleanly under RTL
  await page.getByRole('radio', { name: '日期时间' }).click();
  const calendarNav = page.locator('.mason-calendar-head svg').first();
  await expect(calendarNav).toBeVisible();
  const transformMatrix = await calendarNav.evaluate((el) => getComputedStyle(el).transform);
  // scaleX(-1) computes to matrix(-1, 0, 0, 1, 0, 0)
  expect(transformMatrix).toContain('-1');

  const overflowDates = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflowDates).toBeLessThanOrEqual(1);
});

test('rapid interaction interruption leaves zero stuck overlays or errors', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await enterGallery(page, 'basalt');
  const search = page.getByRole('searchbox', { name: '查找组件' });

  // Rapidly open & Escape-dismiss a live SelectField 5 times in a row
  await search.fill('SelectField');
  const selectTrigger = page.locator('.ms-grid [data-slot="trigger"]').first();
  await expect(selectTrigger).toBeVisible();
  const popover = page.locator('.mason-select-popover');
  for (let i = 0; i < 5; i += 1) {
    await selectTrigger.click();
    await expect(popover).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(popover).toHaveCount(0);
  }

  // Rapidly toggle Accordion triggers
  await search.fill('Accordion');
  const firstTrigger = page.locator('.mason-accordion-trigger').first();
  await expect(firstTrigger).toBeVisible();
  for (let i = 0; i < 6; i += 1) {
    await firstTrigger.click();
  }

  // Rapidly switch Tabs
  await search.fill('Tabs');
  const tabs = page.locator('.mason-tab');
  const tabCount = await tabs.count();
  expect(tabCount).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < 6; i += 1) {
    await tabs.nth(i % tabCount).click();
  }

  expect(pageErrors).toEqual([]);
});

test.describe('nested pointer-light arbitration', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('caps simultaneously hovered tracked ancestor layers to at most 2 and updates directional light angle', async ({
    page,
  }) => {
    await enterGallery(page, 'basalt');
    const search = page.getByRole('searchbox', { name: '查找组件' });
    await search.fill('AvatarGroup');

    // Hover an interactive overflow button nested inside AvatarGroup inside StoneCard/example
    const overflowBtn = page.locator('.mason-avatar-overflow').first();
    await expect(overflowBtn).toBeVisible();
    const box = await overflowBtn.boundingBox();
    expect(box).not.toBeNull();

    await page.mouse.move(box!.x + box!.width * 0.8, box!.y + box!.height * 0.2);
    await page.mouse.move(box!.x + box!.width * 0.9, box!.y + box!.height * 0.3, { steps: 4 });
    await page.waitForTimeout(80);

    const activeHoverCount = await page.evaluate(
      () => document.querySelectorAll('[data-mason-light="hover"]').length,
    );
    expect(activeHoverCount).toBeGreaterThanOrEqual(1);
    expect(activeHoverCount).toBeLessThanOrEqual(2);

    const lightAngle = await overflowBtn.evaluate((el) =>
      el.style.getPropertyValue('--mason-light-angle'),
    );
    expect(lightAngle).toMatch(/deg$/);
  });
});
