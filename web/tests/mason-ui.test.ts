import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, beforeEach } from 'vitest';
import {
  Accordion,
  Alert,
  AppShell,
  ApprovalCard,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Checkbox,
  Cluster,
  CodeSlab,
  ConsoleTrace,
  Container,
  CoveWell,
  Dialog,
  DiffViewer,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyState,
  Field,
  Grid,
  GridItem,
  HStack,
  HoldButton,
  IconButton,
  Kbd,
  MASON_THEME_INIT_SCRIPT,
  MasonNumber,
  MasonReveal,
  MasonStagePresence,
  MasonSurfaceProvider,
  Menu,
  NativeSelect,
  NumberField,
  ObsidianSlab,
  PageHeader,
  Pagination,
  Panel,
  ProgressBar,
  Radio,
  RadioGroup,
  ScrollArea,
  Section,
  SegmentedControl,
  Select,
  SelectField,
  Shortcut,
  Skeleton,
  Slider,
  Spacer,
  Spinner,
  SplitPane,
  Stack,
  StatusBeacon,
  StoneCard,
  StoneKnob,
  StoneMeter,
  Surface,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TagGroup,
  TelemetryCard,
  TelemetryGrid,
  ThemeModeSelector,
  ThemeToggle,
  Tooltip,
  VStack,
  avatarToneIndex,
  buttonVariants,
  cn,
  createSlotVariants,
  createVariants,
  getMasonSurfaceAttributes,
  masonCardArrive,
  masonInspectorDrawer,
  masonModal,
  masonPopover,
  masonSpringCeramic,
  masonSpringDetent,
  masonSpringSheet,
  masonSpringStone,
  masonStaggerDelay,
  masonToast,
  masonViewSwap,
  resolveMasonTheme,
  slotClass,
  surfaceVariants,
  toast,
  useMasonSurface,
} from '@mason-ui/react';

describe('Mason UI — Theme & Motion Foundation', () => {
  it('resolves theme preferences against system color scheme', () => {
    expect(resolveMasonTheme('light', 'dark')).toBe('light');
    expect(resolveMasonTheme('dark', 'light')).toBe('dark');
    expect(resolveMasonTheme('system', 'dark')).toBe('dark');
    expect(resolveMasonTheme('system', 'light')).toBe('light');
  });

  it('ships a compact FOUC-prevention bootstrap script', () => {
    expect(MASON_THEME_INIT_SCRIPT).toContain('color-scheme');
    expect(MASON_THEME_INIT_SCRIPT).toContain('theme-color');
  });

  it('caps tight stagger delays at or below 200ms', () => {
    expect(masonStaggerDelay(0)).toBe(0);
    expect(masonStaggerDelay(1)).toBeGreaterThan(0);
    expect(masonStaggerDelay(2)).toBeGreaterThan(masonStaggerDelay(1));
    expect(masonStaggerDelay(20)).toBeLessThanOrEqual(0.2);
  });

  it('enforces compositor-only transform strings and never starts from scale(0)', () => {
    for (const variant of [
      masonViewSwap,
      masonInspectorDrawer,
      masonPopover,
      masonModal,
      masonCardArrive,
      masonToast,
    ]) {
      const serialized = JSON.stringify(variant);
      expect(serialized).toContain('transform');
      expect(serialized).not.toContain('scale(0)');
    }
    for (const spring of [
      masonSpringStone,
      masonSpringCeramic,
      masonSpringDetent,
      masonSpringSheet,
    ]) {
      expect(spring).toMatchObject({ type: 'spring' });
    }
  });

  it('computes deterministic avatar tones in [0, 4]', () => {
    expect(avatarToneIndex('')).toBeNull();
    expect(avatarToneIndex(undefined)).toBeNull();
    const toneA = avatarToneIndex('Architect');
    expect(toneA).toBe(avatarToneIndex('Architect'));
    expect(toneA).toBeGreaterThanOrEqual(0);
    expect(toneA).toBeLessThanOrEqual(4);
  });
});

describe('Mason UI — Core Architecture (Variants, Slots & Surface Context)', () => {
  it('merges class names cleanly with cn() and slotClass()', () => {
    expect(cn('a', false, null, undefined, ['b', ['c']])).toBe('a b c');
    expect(slotClass('mason-trigger', { trigger: 'custom-trigger' }, 'trigger')).toBe(
      'mason-trigger custom-trigger',
    );
    expect(slotClass('mason-trigger', undefined, 'trigger')).toBe('mason-trigger');
  });

  it('evaluates typed variants, compoundVariants, and slot recipes', () => {
    const chip = createVariants({
      base: 'chip',
      variants: {
        tone: { stone: 'chip--stone', emerald: 'chip--emerald' },
        active: { true: 'is-active', false: '' },
      },
      compoundVariants: [
        { when: { tone: 'stone', active: true }, className: 'chip--stone-active' },
      ],
      defaultVariants: { tone: 'stone', active: false },
    });

    expect(chip()).toBe('chip chip--stone');
    expect(chip({ tone: 'stone', active: true, className: 'extra' })).toBe(
      'chip chip--stone is-active chip--stone-active extra',
    );

    const cardSlots = createSlotVariants({
      slots: { root: 'card', header: 'card-head' },
      variants: {
        compact: { true: { root: 'card--compact', header: 'card-head--compact' } },
      },
    });
    const built = cardSlots({ compact: true }, { header: 'override-head' });
    expect(built.root()).toBe('card card--compact');
    expect(built.header('extra')).toBe('card-head card-head--compact override-head extra');

    expect(buttonVariants({ variant: 'primary', size: 'lg' })).toContain('mason-btn--primary');
    expect(surfaceVariants({ variant: 'well', radius: 'lg' })).toContain('mason-surface--well');
  });

  it('propagates stone finish & derived theme polarity through MasonSurfaceProvider', () => {
    function SurfaceProbe() {
      const ctx = useMasonSurface();
      const attrs = getMasonSurfaceAttributes(ctx);
      return createElement('span', {
        'data-probe-stone': attrs['data-mason-stone'],
        'data-probe-theme': attrs['data-mason-theme'],
        'data-probe-size': ctx.controlSize,
      });
    }

    const whiteHtml = renderToStaticMarkup(
      createElement(
        MasonSurfaceProvider,
        { stone: 'limestone', controlSize: 'lg' },
        createElement(SurfaceProbe),
      ),
    );
    expect(whiteHtml).toContain('data-probe-stone="limestone"');
    expect(whiteHtml).toContain('data-probe-theme="light"');
    expect(whiteHtml).toContain('data-probe-size="lg"');

    const stoneCardHtml = renderToStaticMarkup(
      createElement(StoneCard, { stone: 'basalt', title: 'Black Slab' }, createElement(SurfaceProbe)),
    );
    expect(stoneCardHtml).toContain('data-probe-stone="basalt"');
    expect(stoneCardHtml).toContain('data-probe-theme="dark"');
    expect(stoneCardHtml).toContain('data-probe-size="lg"');
  });
});

describe('Mason UI — Imperative Toast Store', () => {
  beforeEach(() => {
    toast.dismiss();
  });

  it('adds, updates, and dismisses toasts cleanly', () => {
    const id1 = toast('Saved');
    const id2 = toast.success('Merged', { description: '3 files updated' });
    toast.warning('Watch out', { id: id1 });
    toast.error('Failed');
    expect(id1).toBeTruthy();
    expect(id2).toBeTruthy();
    toast.dismiss(id2);
    toast.dismiss();
  });
});

describe('Mason UI — Compound Primitives, Slots & Preset Parity', () => {
  it('renders Compound Select, Menu, Accordion, and Dialog parts with data-slot and classNames', () => {
    const html = renderToStaticMarkup(
      createElement(
        MasonSurfaceProvider,
        { stone: 'limestone' },
        createElement(
          Select.Root,
          {
            defaultSelectedKey: 'basalt',
            size: 'lg',
            classNames: { trigger: 'custom-select-trigger', label: 'custom-select-label' },
          },
          createElement(Select.Label, null, 'Stone Finish'),
          createElement(
            Select.Trigger,
            null,
            createElement(Select.Value),
            createElement(Select.Indicator),
          ),
          createElement(
            Select.Popover,
            null,
            createElement(
              Select.ListBox,
              null,
              createElement(Select.Item, { id: 'basalt' }, 'Black Basalt'),
              createElement(Select.Item, { id: 'limestone' }, 'White Limestone'),
            ),
          ),
        ),
        createElement(
          Menu.Root,
          null,
          createElement(Button, { variant: 'outline' }, 'Open Menu'),
          createElement(
            Menu.Popover,
            null,
            createElement(
              Menu.Content,
              { 'aria-label': 'Actions' },
              createElement(
                Menu.Section,
                null,
                createElement(Menu.SectionLabel, null, 'Group'),
                createElement(Menu.Item, { id: 'a' }, 'Action A'),
              ),
            ),
          ),
        ),
        createElement(
          Accordion,
          {
            type: 'single',
            defaultExpandedIds: ['item-1'],
            classNames: { root: 'custom-acc-root', trigger: 'custom-acc-trigger' },
          },
          createElement(
            Accordion.Item,
            { id: 'item-1' },
            createElement(Accordion.Trigger, { subtitle: 'Compound' }, 'Architecture'),
            createElement(Accordion.Content, null, 'Zero important layers'),
          ),
        ),
        createElement(
          StoneCard,
          {
            title: 'Specimen',
            stone: 'basalt',
            classNames: { header: 'custom-card-header', body: 'custom-card-body' },
          },
          createElement(Dialog.Body, { className: 'custom-dialog-body' }, 'Body Slot'),
        ),
      ),
    );

    expect(html).toContain('data-slot="select"');
    expect(html).toContain('data-slot="trigger"');
    expect(html).toContain('data-mason-depth="carved"');
    expect(html).toContain('data-mason-control="lg"');
    expect(html).toContain('custom-select-trigger');
    expect(html).toContain('custom-select-label');
    expect(html).toContain('data-slot="button"');
    expect(html).toContain('data-mason-depth="flush"');
    expect(html).toContain('data-mason-interactive="key"');
    expect(html).toContain('data-slot="accordion"');
    expect(html).toContain('custom-acc-root');
    expect(html).toContain('custom-acc-trigger');
    expect(html).toContain('Zero important layers');
    expect(html).toContain('data-slot="stone-card"');
    expect(html).toContain('custom-card-header');
    expect(html).toContain('custom-card-body');
    expect(html).toContain('custom-dialog-body');
  });
});

describe('Mason UI — SSR Rendering & ARIA Semantics', () => {
  it('renders core primitive components with semantic attributes', () => {
    const html = renderToStaticMarkup(
      createElement(
        'div',
        null,
        createElement(Button, { variant: 'primary' }, 'Save'),
        createElement(IconButton, { label: 'Close' }, 'X'),
        createElement(Surface, { variant: 'plate', radius: 'lg' }, 'Plate'),
        createElement(ObsidianSlab, null, 'Slab'),
        createElement(CoveWell, null, 'Well'),
        createElement(Badge, { tone: 'emerald', dot: true }, 'Live'),
        createElement(StatusBeacon, { status: 'working', label: 'Running' }),
        createElement(Field, { label: 'Name', value: 'Mason', onChange: () => {} }),
        createElement(SelectField, {
          label: 'Role',
          value: 'dev',
          onChange: () => {},
          options: [{ value: 'dev', label: 'Developer' }],
        }),
        createElement(SegmentedControl, {
          value: 'a',
          onChange: () => {},
          options: [
            { id: 'a', label: 'Studio' },
            { id: 'b', label: 'Fleet' },
          ],
        }),
        createElement(
          Tabs,
          { defaultSelectedKey: 't1' },
          createElement(
            TabList,
            { 'aria-label': 'Panels' },
            createElement(Tab, { id: 't1' }, 'One'),
          ),
          createElement(TabPanel, { id: 't1' }, 'Content'),
        ),
        createElement(Kbd, null, 'ESC'),
        createElement(Shortcut, { keys: ['K'] }),
        createElement(Avatar, { name: 'Builder', status: 'online' }),
        createElement(EmptyState, {
          variant: 'hero',
          title: 'Clean Slate',
          description: 'Nothing pending',
        }),
        createElement(
          StoneCard,
          { title: 'Preferences', stone: 'basalt', shader: true, interactiveLight: true },
          createElement(Switch, { label: 'Notifications', isSelected: true, onChange: () => {} }),
          createElement(Checkbox, { label: 'Show tooltips', isSelected: true, onChange: () => {} }),
          createElement(
            RadioGroup,
            { label: 'Appearance', value: 'dark', onChange: () => {} },
            createElement(Radio, { value: 'light' }, 'Light'),
            createElement(Radio, { value: 'dark' }, 'Dark'),
          ),
          createElement(Slider, { label: 'Volume', value: 60, onChange: () => {} }),
          createElement(StoneKnob, { label: 'Light Angle', value: 180, onChange: () => {} }),
          createElement(StoneMeter, { label: 'Level', value: 68 }),
          createElement(HoldButton, { onCommit: () => {} }, 'Hold to Commit'),
          createElement(Divider),
        ),
        createElement(ThemeToggle),
        createElement(ThemeModeSelector),
        createElement(MasonNumber, { value: 98.4, format: (v) => `${v.toFixed(1)}%` }),
        createElement(MasonReveal, null, 'Revealed'),
        createElement(MasonStagePresence, { stageKey: 'a' }, 'Stage A'),
        createElement(DropdownMenu, {
          trigger: createElement(Button, null, 'Actions'),
          items: [{ id: 'copy', label: 'Copy' }],
        }),
        createElement(
          Tooltip,
          { content: 'Help tip' },
          createElement(Button, null, 'Hover me'),
        ),
        createElement(Accordion, {
          defaultExpandedIds: ['q1'],
          items: [{ id: 'q1', title: 'Question', content: 'Answer' }],
        }),
        createElement(Drawer, { open: false, onClose: () => {} }, 'Hidden Drawer'),
        createElement(NumberField, { label: 'Workers', value: 4, onChange: () => {}, unit: 'x' }),
        createElement(TagGroup, {
          label: 'Tags',
          selectedIds: ['t1'],
          onToggle: () => {},
          items: [{ id: 't1', label: 'Obsidian' }],
        }),
        createElement(ProgressBar, { label: 'Build', value: 65 }),
        createElement(Spinner, { size: 'md' }),
        createElement(Alert, { tone: 'emerald', title: 'Ready', description: 'All checks green' }),
        createElement(Skeleton, { variant: 'text', lines: 2 }),
        createElement(Breadcrumbs, { items: [{ id: 'a', label: 'Root' }, { id: 'b', label: 'UI' }] }),
        createElement(Pagination, { page: 2, totalPages: 5, onChange: () => {} }),
      ),
    );

    expect(html).toContain('mason-btn--primary');
    expect(html).toContain('mason-select-trigger');
    expect(html).toContain('mason-menu-anchor');
    expect(html).toContain('mason-accordion');
    expect(html).toContain('mason-number-group');
    expect(html).toContain('mason-tag-group');
    expect(html).toContain('mason-progress-track');
    expect(html).toContain('mason-spinner');
    expect(html).toContain('mason-alert--emerald');
    expect(html).toContain('mason-skeleton');
    expect(html).toContain('mason-breadcrumbs');
    expect(html).toContain('mason-pagination');
    expect(html).toContain('98.4%');
    expect(html).toContain('Revealed');
    expect(html).toContain('Stage A');
    expect(html).toContain('aria-label="Close"');
    expect(html).toContain('mason-obsidian-slab');
    expect(html).toContain('mason-cove-well');
    expect(html).toContain('mason-stone-card');
    expect(html).toContain('mason-stone-shader');
    expect(html).toContain('mason-knob-dial');
    expect(html).toContain('mason-meter-trough');
    expect(html).toContain('mason-hold-btn');
    expect(html).toContain('mason-switch-track');
    expect(html).toContain('mason-checkbox-box');
    expect(html).toContain('mason-radio-jewel');
    expect(html).toContain('mason-slider-trough');
    expect(html).toContain('role="separator"');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('mason-theme-toggle');
    expect(html).toContain('mason-theme-grid');
  });

  it('renders engineering workbench suite cleanly', () => {
    const html = renderToStaticMarkup(
      createElement(
        AppShell,
        {
          sidebar: createElement('nav', null, 'Rail'),
          header: createElement('div', null, 'Header'),
          statusBar: createElement('div', null, 'Connected'),
        },
        createElement(
          TelemetryGrid,
          { columns: 2 },
          createElement(TelemetryCard, {
            label: 'Worktrees',
            value: 3,
            unit: 'active',
            hint: 'Isolated',
            hintTone: 'emerald',
          }),
        ),
        createElement(CodeSlab, {
          title: 'config.yaml',
          language: 'yaml',
          showLineNumbers: true,
          code: 'theme: obsidian\nmode: dual',
        }),
        createElement(ConsoleTrace, {
          title: 'Build',
          status: 'success',
          duration: '1.2s',
          defaultOpen: true,
          command: 'npm run build',
          output: 'OK',
        }),
        createElement(DiffViewer, {
          branch: 'wt/mason',
          files: [{ path: 'src/index.ts', status: 'M', additions: 12, deletions: 4 }],
          diff: '@@ -1,2 +1,3 @@\n+export const ok = true;\n-export const ok = false;',
        }),
        createElement(ApprovalCard, {
          kind: 'approval',
          title: 'Apply Worktree',
          command: 'git merge wt/mason',
          statusText: 'Approved',
        }),
      ),
    );

    expect(html).toContain('mason-shell');
    expect(html).toContain('mason-telemetry-card');
    expect(html).toContain('mason-code-slab');
    expect(html).toContain('mason-console-trace');
    expect(html).toContain('mason-diff-line--add');
    expect(html).toContain('mason-diff-line--del');
    expect(html).toContain('mason-approval');
    expect(html).toContain('role="status"');
  });

  it('renders Layout architecture primitives (Stack, Cluster, Grid, Container, PageHeader, Section, Panel, ScrollArea, SplitPane)', () => {
    const html = renderToStaticMarkup(
      createElement(
        Container,
        { size: 'lg', gutter: 'md' },
        createElement(PageHeader, {
          eyebrow: 'LAYOUT',
          title: 'Workspace Layout',
          description: 'Architectural rhythm & split panes.',
          actions: createElement(Button, { size: 'sm' }, 'Action'),
        }),
        createElement(
          Stack,
          { direction: 'vertical', gap: 'md', divided: true },
          createElement(
            HStack,
            { gap: 'sm' },
            createElement(Cluster, { gap: 'xs' }, createElement(Badge, null, 'Bento')),
            createElement(Spacer),
          ),
          createElement(
            VStack,
            { gap: 'sm' },
            createElement(
              Grid,
              { columns: 3, gap: 'md' },
              createElement(GridItem, { colSpan: 2 }, 'Wide Tile'),
              createElement(GridItem, null, 'Side Tile'),
            ),
          ),
          createElement(
            Section,
            { title: 'Structured Section', surface: 'plate' },
            createElement(
              Panel,
              { title: 'Stone Panel', footer: createElement('span', null, 'Dock') },
              'Body',
            ),
          ),
          createElement(ScrollArea, { maxHeight: 160, carved: true, fadeEdges: true }, 'Scrollable'),
          createElement(SplitPane, {
            orientation: 'horizontal',
            defaultRatio: 0.4,
            primary: 'Left Pane',
            secondary: 'Right Pane',
          }),
        ),
      ),
    );

    expect(html).toContain('mason-container--lg');
    expect(html).toContain('mason-page-header');
    expect(html).toContain('mason-stack--divided');
    expect(html).toContain('mason-cluster');
    expect(html).toContain('mason-spacer');
    expect(html).toContain('mason-grid--cols-3');
    expect(html).toContain('grid-column:span 2 / span 2');
    expect(html).toContain('mason-section--plate');
    expect(html).toContain('mason-panel--sheet');
    expect(html).toContain('mason-scroll-area--carved');
    expect(html).toContain('mason-split--horizontal');
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-valuenow="40"');
  });
});

describe('Mason UI — Stylesheet Design System Contracts', () => {
  const pkgRoot = fileURLToPath(new URL('..', import.meta.url));
  const stylesDir = resolve(pkgRoot, 'src/styles');

  it('declares deterministic native CSS @layer order and wraps every stylesheet in its layer', () => {
    const layers = readFileSync(resolve(stylesDir, 'layers.css'), 'utf8');
    expect(layers).toContain(
      '@layer theme, base, mason.tokens, mason.base, mason.primitives, mason.components, mason.materials, mason.workbench, components, mason.overrides, utilities;',
    );

    const expectedLayerFiles: [string, string][] = [
      ['tokens.css', '@layer mason.tokens'],
      ['base.css', '@layer mason.base'],
      ['physical-primitives.css', '@layer mason.primitives'],
      ['components/button.css', '@layer mason.components'],
      ['components/surface.css', '@layer mason.components'],
      ['components/layout.css', '@layer mason.components'],
      ['components/form.css', '@layer mason.components'],
      ['components/navigation.css', '@layer mason.components'],
      ['components/feedback.css', '@layer mason.components'],
      ['components/overlay.css', '@layer mason.components'],
      ['materials.css', '@layer mason.materials'],
      ['workbench.css', '@layer mason.workbench'],
    ];

    for (const [rel, layerHeader] of expectedLayerFiles) {
      const css = readFileSync(resolve(stylesDir, rel), 'utf8');
      expect(css, `${rel} must be wrapped in ${layerHeader}`).toContain(layerHeader);
    }
  });

  it('eliminates structural !important across materials, workbench, primitives, and core component modules', () => {
    const stripComments = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '');
    const zeroImportantFiles = [
      'tokens.css',
      'theme.css',
      'utilities.css',
      'physical-primitives.css',
      'materials.css',
      'workbench.css',
      'components/button.css',
      'components/surface.css',
      'components/layout.css',
      'components/form.css',
      'components/navigation.css',
    ];

    for (const rel of zeroImportantFiles) {
      const css = stripComments(readFileSync(resolve(stylesDir, rel), 'utf8'));
      expect(css, `${rel} must not contain structural !important`).not.toContain('!important');
    }

    // In overlay.css, !important is strictly reserved for 0ms instant keyboard surfaces (.mason-instant)
    const overlayCss = stripComments(readFileSync(resolve(stylesDir, 'components/overlay.css'), 'utf8'));
    const overlayImportantLines = overlayCss
      .split('\n')
      .filter((line) => line.includes('!important'));
    for (const line of overlayImportantLines) {
      expect(line).toMatch(/(animation-duration|transition-duration):\s*0ms\s*!important/);
    }
  });

  it('guards interactive button :hover rules so :active / [data-pressed] tactile depression always wins and uses 120fps pointer rim-light', () => {
    const buttonCss = readFileSync(resolve(stylesDir, 'components/button.css'), 'utf8');
    const formCss = readFileSync(resolve(stylesDir, 'components/form.css'), 'utf8');
    const navCss = readFileSync(resolve(stylesDir, 'components/navigation.css'), 'utf8');
    const feedbackCss = readFileSync(resolve(stylesDir, 'components/feedback.css'), 'utf8');
    const overlayCss = readFileSync(resolve(stylesDir, 'components/overlay.css'), 'utf8');
    const utilitiesCss = readFileSync(resolve(stylesDir, 'utilities.css'), 'utf8');
    const primitivesCss = readFileSync(resolve(stylesDir, 'physical-primitives.css'), 'utf8');
    const buttonTsx = readFileSync(resolve(pkgRoot, 'src/components/Button.tsx'), 'utf8');
    const segmentedTsx = readFileSync(resolve(pkgRoot, 'src/components/SegmentedControl.tsx'), 'utf8');
    const tabsTsx = readFileSync(resolve(pkgRoot, 'src/components/Tabs.tsx'), 'utf8');
    const navTsx = readFileSync(resolve(pkgRoot, 'src/components/Navigation.tsx'), 'utf8');
    const pointerLightTs = readFileSync(resolve(pkgRoot, 'src/core/pointer-light.ts'), 'utf8');
    const hoverIdx = buttonCss.indexOf('@media (hover: hover)');
    const activeIdx = buttonCss.indexOf('.mason-btn:not(:disabled):not([data-disabled]):active');
    expect(buttonCss).toContain(':not(:active):not([data-pressed])');
    expect(buttonCss).toContain("[aria-expanded='true']");
    expect(buttonCss).toContain('var(--mason-cw-face-dark)');
    expect(buttonCss).toContain('--mason-rim-power: 100%');
    for (const css of [utilitiesCss, buttonCss, formCss, feedbackCss, overlayCss]) {
      expect(css).toContain('var(--mason-lx');
      expect(css).toContain('var(--mason-light-angle');
      expect(css).not.toContain('var(--mason-light-x');
    }
    expect(navCss).not.toContain('var(--mason-light-x');
    for (const tsx of [segmentedTsx, tabsTsx, navTsx]) {
      expect(tsx).toContain('mason-carved');
      expect(tsx).toContain('mason-extruded-pill');
    }
    expect(buttonCss).not.toContain('translateY(-1px)');
    expect(primitivesCss).not.toContain('translateY(-1px)');
    expect(buttonCss).not.toContain('.mason-btn--primary::after');
    expect(buttonTsx).toContain('useCarvedPointerLight');
    expect(pointerLightTs).toContain('directional = true');
    expect(pointerLightTs).toContain('REST_BOTTOM_THETA');
    expect(hoverIdx).toBeGreaterThan(-1);
    expect(activeIdx).toBeGreaterThan(hoverIdx);
  });

  it('supports dual global and scoped Light/Dark modes and unified geometry/state tokens', () => {
    const tokens = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8');
    expect(tokens).toContain('--mason-stone-bg');
    expect(tokens).toContain('--mason-slab-bg');
    expect(tokens).toContain('light-dark(');
    expect(tokens).toContain('@property --mason-rim-power');
    expect(tokens).toContain('@property --mason-focus-mix');
    expect(tokens).toContain('@property --mason-rim-radius');
    expect(tokens).toContain("[data-mason-theme='dark']");
    expect(tokens).toContain("[data-mason-theme='light']");
    for (const token of [
      '--mason-h-sm:',
      '--mason-h-md:',
      '--mason-h-lg:',
      '--mason-control-h:',
      '--mason-radius-xs:',
      '--mason-radius-sm:',
      '--mason-radius-md:',
      '--mason-radius-lg:',
      '--mason-radius-panel:',
      '--mason-focus-border:',
      '--mason-focus-halo:',
      '--mason-invalid-border:',
      '--mason-invalid-halo:',
      '--mason-disabled-opacity:',
      '--mason-bevel-hover:',
      '--mason-key-pressed-shadow:',
      '--mason-recess-focus:',
      '--mason-recess-invalid:',
    ]) {
      expect(tokens).toContain(token);
    }
  });

  it('includes reduced-motion and forced-colors accessibility protections', () => {
    const base = readFileSync(resolve(stylesDir, 'base.css'), 'utf8');
    expect(base).toContain('prefers-reduced-motion: reduce');
    expect(base).toContain('forced-colors: active');
    expect(base).toContain('overflow-x: clip');
  });

  it('uses overflow-x: clip on Showcase body so sticky headers survive React Aria overlay scroll-lock', () => {
    const showcaseCss = readFileSync(resolve(pkgRoot, 'showcase/showcase.css'), 'utf8');
    const bodyBlock = showcaseCss.match(/body\s*\{[^}]*\}/)?.[0] ?? '';
    expect(bodyBlock).toContain('overflow-x: clip');
    expect(bodyBlock).not.toContain('overflow-x: hidden');
  });

  it('animates floating Popover and Tooltip containers as unified objects via native React Aria entering/exiting states', () => {
    const overlayCss = readFileSync(resolve(stylesDir, 'components/overlay.css'), 'utf8');
    expect(overlayCss).toContain('@keyframes masonPopoverTransformIn');
    expect(overlayCss).toContain('@keyframes masonPopoverOpacityIn');
    expect(overlayCss).toContain('@keyframes masonPopoverTransformOut');
    expect(overlayCss).toContain('@keyframes masonPopoverOpacityOut');
    expect(overlayCss).toContain('.mason-popover[data-entering]');
    expect(overlayCss).toContain('.mason-popover[data-exiting]');
    expect(overlayCss).toContain('.mason-tooltip[data-entering]');
    expect(overlayCss).toContain('.mason-tooltip[data-exiting]');
    expect(overlayCss).toContain('var(--trigger-anchor-point');
  });

  it('uses GPU-composited thumb carrier and universal tactile feedback animations across interactive controls', () => {
    const formCss = readFileSync(resolve(stylesDir, 'components/form.css'), 'utf8');
    const navCss = readFileSync(resolve(stylesDir, 'components/navigation.css'), 'utf8');
    expect(formCss).toContain('.mason-slider-thumb-carrier');
    expect(formCss).toContain('.mason-slider-thumb-hitbox');
    expect(formCss).toContain('.mason-slider[data-dragging] .mason-slider-thumb');
    expect(formCss).toContain('.mason-select-option:active');
    expect(navCss).toContain('@keyframes masonTabPanelIn');
    expect(navCss).toContain('.mason-page-btn:not(:disabled):active');
    expect(navCss).toContain('.mason-segmented-item:not(:disabled):active');
  });

  it('enforces 120Hz performance invariants: non-inheriting pointer vars, 2-pass WebGL FBO, GPU rim translate, and CSS containment', () => {
    const tokens = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8');
    const shaderSrc = readFileSync(
      resolve(pkgRoot, 'src/components/StoneShaderSurface.tsx'),
      'utf8',
    );
    const surfaceSrc = readFileSync(resolve(pkgRoot, 'src/components/Surface.tsx'), 'utf8');
    const showcaseCss = readFileSync(resolve(pkgRoot, 'showcase/showcase.css'), 'utf8');

    expect(tokens).toContain('@property --mason-light-x');
    expect(tokens).toContain('@property --mason-light-y');
    expect(tokens).toContain('@property --mason-lx');
    expect(tokens).toContain('@property --mason-ly');
    expect(tokens).toContain('@property --mason-light-angle');
    expect(shaderSrc).toContain('BAKE_FRAGMENT_SHADER');
    expect(shaderSrc).toContain('RELIGHT_FRAGMENT_SHADER');
    expect(shaderSrc).toContain('createFramebuffer');
    expect(shaderSrc).toContain('ResizeObserver');
    expect(surfaceSrc).toContain('mason-stone-rim-clip');
    expect(surfaceSrc).not.toContain('rimRef.current.style.background');
    expect(showcaseCss).toContain('content-visibility: auto');
    expect(showcaseCss).toContain('contain: layout style');
  });

  it('emits an Open-Code dist/registry.json manifest referencing existing source and CSS modules', () => {
    const registryPath = resolve(pkgRoot, 'dist/registry.json');
    if (!existsSync(registryPath)) return;
    const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
    expect(registry.name).toBe('@mason-ui/react');
    expect(registry.architecture.stones).toEqual(['basalt', 'limestone']);
    expect(registry.architecture.layers).toHaveLength(7);
    expect(registry.items.length).toBeGreaterThanOrEqual(20);
    for (const item of itemFiles(registry)) {
      expect(existsSync(resolve(pkgRoot, item)), `missing ${item}`).toBe(true);
    }
    for (const style of itemStyles(registry)) {
      expect(existsSync(resolve(stylesDir, style)), `missing style ${style}`).toBe(true);
    }
  });

  it('orders Tailwind v4 theme/base layers below Mason layers and utilities above, and keeps grid/overlay/native-select invariants intact', () => {
    const layersCss = readFileSync(resolve(stylesDir, 'layers.css'), 'utf8');
    const overlayCss = readFileSync(resolve(stylesDir, 'components/overlay.css'), 'utf8');
    const formCss = readFileSync(resolve(stylesDir, 'components/form.css'), 'utf8');
    const workbenchCss = readFileSync(resolve(stylesDir, 'workbench.css'), 'utf8');
    const dialogSrc = readFileSync(resolve(pkgRoot, 'src/components/Dialog.tsx'), 'utf8');

    const layerDecl = layersCss.match(/@layer\s+([^;]+);/)?.[1] ?? '';
    const ordered = layerDecl.split(',').map((s) => s.trim());
    expect(ordered.indexOf('base')).toBeGreaterThanOrEqual(0);
    expect(ordered.indexOf('mason.components')).toBeGreaterThan(ordered.indexOf('base'));
    expect(ordered.indexOf('utilities')).toBeGreaterThan(ordered.indexOf('mason.workbench'));

    const materialsCss = readFileSync(resolve(stylesDir, 'materials.css'), 'utf8');
    expect(overlayCss).toContain('.mason-stone-finish-grid');
    expect(overlayCss).toContain('repeat(2, minmax(0, 1fr))');
    expect(formCss).toContain('.mason-native-select-shell');
    expect(formCss).toContain('appearance: none');
    expect(formCss).toContain('.mason-native-select::picker-icon');
    expect(formCss).toContain('line-height: calc(var(--mason-control-h) - 2px)');
    expect(workbenchCss).toContain('min-width: 0');
    expect(dialogSrc).toContain('handleDialogKeyDown');
    // Global html[data-mason-stone] must never invert page-level Alerts or clobber Light-mode rim-light tokens
    expect(materialsCss).toContain("[data-mason-stone='basalt']:not(:root) .mason-alert");
    expect(materialsCss).toContain("[data-mason-stone='limestone']:not(:root) .mason-alert");
    expect(materialsCss).not.toMatch(/(?:^|\n)\s*\[data-mason-stone='(?:basalt|limestone)'\]\s+\.mason-alert/);
    const rootBlock = materialsCss.match(/:root\s*\{[\s\S]*?\n\s*\}/)?.[0] ?? '';
    expect(rootBlock).not.toContain('--mason-rim-light-hover');

    const html = renderToStaticMarkup(
      createElement(
        NativeSelect,
        { 'aria-label': 'Provider', value: 'codex', onChange: () => {} },
        createElement('option', { value: 'codex' }, 'Codex'),
      ),
    );
    expect(html).toContain('mason-native-select-shell');
    expect(html).toContain('mason-native-select');
    expect(html).toContain('Codex');
  });
});

function itemFiles(registry: { items: { files: string[] }[] }): string[] {
  return registry.items.flatMap((i) => i.files);
}

function itemStyles(registry: { items: { styles: string[] }[] }): string[] {
  return registry.items.flatMap((i) => i.styles);
}
