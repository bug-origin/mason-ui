import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement as h, createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  Alert,
  AppShell,
  ApprovalCard,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumbs,
  Button,
  Calendar,
  Checkbox,
  CheckboxGroup,
  Cluster,
  CodeSlab,
  ComboBox,
  CommandPalette,
  ConsoleTrace,
  Container,
  CoveWell,
  DateField,
  DatePicker,
  DateRangePicker,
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
  Input,
  Kbd,
  ListBox,
  MasonNumber,
  MasonProvider,
  MasonReveal,
  MasonStagePresence,
  MasonSurfaceProvider,
  MasonToaster,
  NativeSelect,
  NumberField,
  ObsidianSlab,
  PageHeader,
  Pagination,
  Panel,
  PanelBody,
  PanelFooter,
  PanelHeader,
  Popover,
  ProgressBar,
  ProgressCircle,
  Radio,
  RadioGroup,
  RailNav,
  RangeCalendar,
  ScrollArea,
  SearchField,
  Section,
  SegmentedControl,
  SelectField,
  Shortcut,
  Skeleton,
  Slider,
  Spacer,
  Spinner,
  SplitPane,
  Stack,
  StatusBeacon,
  StepDots,
  Stepper,
  StoneCard,
  StoneFinishSelector,
  StoneKnob,
  StoneMeter,
  StoneShaderSurface,
  Surface,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Table,
  Tabs,
  TagGroup,
  TelemetryCard,
  TelemetryGrid,
  TextArea,
  ThemeModeSelector,
  ThemeToggle,
  TimeField,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  Tooltip,
  VStack,
  assignRef,
  attachCarvedPointerLight,
  cn,
  createToastStore,
  getCustomStonesStyleText,
  getMasonStoneDefinition,
  getPointerLightMetrics,
  getStoneShaderProfile,
  isLightStoneFinish,
  listMasonStones,
  mergeRefs,
  registerMasonStone,
  registerStoneShaderProfile,
  subscribeMasonStones,
  unregisterMasonStone,
  useMasonStone,
  useMasonTheme,
} from '@mason-ui/react';

// ---------------------------------------------------------------------------
// 1. Pointer-Light Engine Hardening (Nested Arbitration, Cached matchMedia, GC)
// ---------------------------------------------------------------------------

interface MockEl {
  parentNode: MockEl | null;
  children: MockEl[];
  isConnected: boolean;
  attrs: Map<string, string>;
  styles: Map<string, string>;
  listeners: Map<string, Set<(e: any) => void>>;
  disabled: boolean;
  rect: { left: number; top: number; width: number; height: number };
  getAttribute: (name: string) => string | null;
  setAttribute: (name: string, value: string) => void;
  removeAttribute: (name: string) => void;
  matches: (selector: string) => boolean;
  contains: (other: MockEl | null) => boolean;
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number };
  addEventListener: (type: string, fn: (e: any) => void) => void;
  removeEventListener: (type: string, fn: (e: any) => void) => void;
  dispatch: (type: string, event?: Record<string, unknown>) => void;
  style: {
    setProperty: (k: string, v: string) => void;
    removeProperty: (k: string) => void;
  };
}

function createMockElement(parent: MockEl | null = null): MockEl {
  const attrs = new Map<string, string>();
  const styles = new Map<string, string>();
  const listeners = new Map<string, Set<(e: any) => void>>();
  const el: MockEl = {
    parentNode: parent,
    children: [],
    isConnected: true,
    attrs,
    styles,
    listeners,
    disabled: false,
    rect: { left: 0, top: 0, width: 120, height: 40 },
    getAttribute: (name) => attrs.get(name) ?? null,
    setAttribute: (name, value) => {
      attrs.set(name, value);
    },
    removeAttribute: (name) => {
      attrs.delete(name);
    },
    matches: () => el.disabled,
    contains: (other) => {
      let cur = other;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentNode;
      }
      return false;
    },
    getBoundingClientRect: () => el.rect,
    addEventListener: (type, fn) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener: (type, fn) => {
      listeners.get(type)?.delete(fn);
    },
    dispatch: (type, event = {}) => {
      const set = listeners.get(type);
      if (!set) return;
      for (const fn of Array.from(set)) fn(event);
    },
    style: {
      setProperty: (k, v) => {
        styles.set(k, v);
      },
      removeProperty: (k) => {
        styles.delete(k);
      },
    },
  };
  parent?.children.push(el);
  return el;
}

describe('Mason UI — Pointer-Light Engine Hardening', () => {
  const origWindow = globalThis.window;
  const origDocument = globalThis.document;

  afterEach(() => {
    if (origWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      globalThis.window = origWindow;
    }
    if (origDocument === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      globalThis.document = origDocument;
    }
  });

  function installMockDom() {
    const winListeners = new Map<string, Set<(e: any) => void>>();
    const docListeners = new Map<string, Set<(e: any) => void>>();
    const mqlListeners = new Set<(e: { matches: boolean }) => void>();
    let rafCounter = 0;
    const pendingRafs = new Map<number, (ts: number) => void>();
    let matchMediaCalls = 0;

    const mql = {
      matches: false,
      addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => mqlListeners.add(fn),
      removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) =>
        mqlListeners.delete(fn),
    };

    const mockWindow = {
      matchMedia: () => {
        matchMediaCalls += 1;
        return mql;
      },
      addEventListener: (type: string, fn: (e: any) => void) => {
        let set = winListeners.get(type);
        if (!set) {
          set = new Set();
          winListeners.set(type, set);
        }
        set.add(fn);
      },
      removeEventListener: (type: string, fn: (e: any) => void) => {
        winListeners.get(type)?.delete(fn);
      },
      requestAnimationFrame: (cb: (ts: number) => void) => {
        const id = ++rafCounter;
        pendingRafs.set(id, cb);
        return id;
      },
      cancelAnimationFrame: (id: number) => {
        pendingRafs.delete(id);
      },
    };

    const mockDocument = {
      hidden: false,
      addEventListener: (type: string, fn: (e: any) => void) => {
        let set = docListeners.get(type);
        if (!set) {
          set = new Set();
          docListeners.set(type, set);
        }
        set.add(fn);
      },
      removeEventListener: (type: string, fn: (e: any) => void) => {
        docListeners.get(type)?.delete(fn);
      },
    };

    (globalThis as Record<string, unknown>).window = mockWindow;
    (globalThis as Record<string, unknown>).document = mockDocument;

    return {
      getMatchMediaCalls: () => matchMediaCalls,
      pendingRafs,
      dispatchWindow: (type: string, event: Record<string, unknown> = {}) => {
        for (const fn of Array.from(winListeners.get(type) ?? [])) fn(event);
      },
      setHidden: (hidden: boolean) => {
        mockDocument.hidden = hidden;
        for (const fn of Array.from(docListeners.get('visibilitychange') ?? [])) fn({});
      },
      setReducedMotion: (matches: boolean) => {
        mql.matches = matches;
        for (const fn of Array.from(mqlListeners)) fn({ matches });
      },
    };
  }

  it('arbitrates deeply nested hover layers (caps active depth to 2), caches matchMedia, pauses when hidden, and auto-GCs disconnected nodes', () => {
    const env = installMockDom();
    const root = createMockElement(null);
    const panel = createMockElement(root);
    const group = createMockElement(panel);
    const leaf = createMockElement(group);

    const hRoot = attachCarvedPointerLight(root as unknown as HTMLElement);
    const hPanel = attachCarvedPointerLight(panel as unknown as HTMLElement);
    const hGroup = attachCarvedPointerLight(group as unknown as HTMLElement);
    const hLeaf = attachCarvedPointerLight(leaf as unknown as HTMLElement);

    try {
      // Hover all 4 nested ancestors simultaneously (StoneCard -> Panel -> AvatarGroup -> Avatar)
      for (const node of [root, panel, group, leaf]) {
        node.dispatch('pointerenter', { pointerType: 'mouse', clientX: 90, clientY: 10 });
      }

      const metrics = getPointerLightMetrics();
      expect(metrics.trackedCount).toBe(4);
      expect(metrics.activeCount).toBe(2);
      expect(metrics.suppressedCount).toBe(2);
      expect(metrics.listening).toBe(true);

      // Deepest 2 layers stay actively lit; outer 2 ancestors are cleanly suppressed
      expect(leaf.getAttribute('data-mason-light')).toBe('hover');
      expect(group.getAttribute('data-mason-light')).toBe('hover');
      expect(panel.getAttribute('data-mason-light')).toBeNull();
      expect(root.getAttribute('data-mason-light')).toBeNull();

      // Leaving the leaf promotes panel back into the active 2-layer window
      leaf.dispatch('pointerleave');
      expect(getPointerLightMetrics().activeCount).toBe(2);
      expect(group.getAttribute('data-mason-light')).toBe('hover');
      expect(panel.getAttribute('data-mason-light')).toBe('hover');
      expect(root.getAttribute('data-mason-light')).toBeNull();

      // Pump 25 pointermoves — matchMedia must NEVER be called per move
      const beforeCalls = env.getMatchMediaCalls();
      for (let i = 0; i < 25; i += 1) {
        env.dispatchWindow('pointermove', { pointerType: 'mouse', clientX: 20 + i * 3, clientY: 14 });
      }
      expect(env.getMatchMediaCalls()).toBe(beforeCalls);

      // Hiding the document cancels scheduled rAF loops immediately
      expect(env.pendingRafs.size).toBeGreaterThan(0);
      env.setHidden(true);
      expect(env.pendingRafs.size).toBe(0);
      env.setHidden(false);

      // Disconnected element is automatically garbage-collected on next pointermove
      const orphan = createMockElement(null);
      attachCarvedPointerLight(orphan as unknown as HTMLElement);
      expect(getPointerLightMetrics().trackedCount).toBe(5);
      orphan.isConnected = false;
      env.dispatchWindow('pointermove', { pointerType: 'mouse', clientX: 50, clientY: 18 });
      expect(getPointerLightMetrics().trackedCount).toBe(4);
    } finally {
      hLeaf.detach();
      hGroup.detach();
      hPanel.detach();
      hRoot.detach();
    }

    const cleaned = getPointerLightMetrics();
    expect(cleaned.trackedCount).toBe(0);
    expect(cleaned.activeCount).toBe(0);
    expect(cleaned.listening).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. Toast Store Isolation & SSR Theme Safety
// ---------------------------------------------------------------------------

describe('Mason UI — Toast Store Isolation & SSR Theme Hydration Safety', () => {
  it('isolates independent createToastStore instances with zero cross-request bleed and frozen SSR snapshots', () => {
    const storeA = createToastStore(2);
    const storeB = createToastStore(4);

    const serverSnap1 = storeA.getServerSnapshot();
    const serverSnap2 = storeA.getServerSnapshot();
    expect(serverSnap1).toBe(serverSnap2);
    expect(Object.isFrozen(serverSnap1)).toBe(true);
    expect(serverSnap1).toHaveLength(0);

    const listenerA = vi.fn();
    const listenerB = vi.fn();
    const unsubA = storeA.subscribe(listenerA);
    const unsubB = storeB.subscribe(listenerB);

    const id1 = storeA.toast('Alpha');
    const id2 = storeA.toast.success('Beta', { description: 'OK' });
    const id3 = storeA.toast.warning('Gamma');

    // storeA respects maxVisible = 2 and never touches storeB
    expect(storeA.getSnapshot().map((t) => t.id)).toEqual([id2, id3]);
    expect(storeB.getSnapshot()).toHaveLength(0);
    expect(listenerA).toHaveBeenCalledTimes(3);
    expect(listenerB).not.toHaveBeenCalled();

    // Update-by-id replaces payload in place
    storeA.toast.error('Beta Failed', { id: id2 });
    expect(storeA.getSnapshot().find((t) => t.id === id2)?.tone).toBe('rose');
    expect(storeA.getSnapshot().find((t) => t.id === id2)?.title).toBe('Beta Failed');

    // Dismiss individual and all
    storeA.toast.dismiss(id2);
    expect(storeA.getSnapshot().map((t) => t.id)).toEqual([id3]);
    storeA.toast.dismiss();
    expect(storeA.getSnapshot()).toHaveLength(0);

    // SSR rendering with MasonProvider + isolated toastStore succeeds cleanly
    storeB.toast('Request B only');
    const html = renderToStaticMarkup(
      h(MasonProvider, { toastStore: storeB }, h(MasonToaster)),
    );
    expect(html).toContain('data-slot="toaster"');
    expect(html).not.toContain('Request B only'); // Server snapshot stays deterministic empty

    expect(id1).toBeTruthy();
    unsubA();
    unsubB();
  });

  it('renders useMasonTheme and useMasonStone deterministically during Node SSR without window/localStorage', () => {
    function ThemeProbe() {
      const theme = useMasonTheme();
      const stone = useMasonStone();
      return h('div', {
        'data-pref': theme.preference,
        'data-resolved': theme.resolved,
        'data-stone': stone.finish,
      });
    }

    const html = renderToStaticMarkup(h(ThemeProbe));
    expect(html).toContain('data-pref="system"');
    expect(html).toContain('data-resolved="dark"');
    expect(html).toContain('data-stone="basalt"');
  });
});

// ---------------------------------------------------------------------------
// 3. Extensible Custom Stone Registry & WebGL Resilience
// ---------------------------------------------------------------------------

describe('Mason UI — Custom Stone Registry & WebGL Resilience', () => {
  afterEach(() => {
    unregisterMasonStone('jade-slate');
  });

  it('registers custom stone finishes with polarity, @layer mason.materials CSS, reactive listeners, and StoneFinishSelector integration', () => {
    const onChange = vi.fn();
    const unsub = subscribeMasonStones(onChange);

    registerMasonStone({
      id: 'jade-slate',
      polarity: 'light',
      label: 'Jade Slate',
      hint: 'Celadon honed mineral',
      tokens: {
        '--mason-canvas': '#eef3ef',
        '--mason-ink': '#16211a',
      },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(isLightStoneFinish('jade-slate')).toBe(true);
    expect(getMasonStoneDefinition('jade-slate')?.label).toBe('Jade Slate');
    expect(listMasonStones().map((s) => s.id)).toContain('jade-slate');

    const css = getCustomStonesStyleText();
    expect(css).toContain('@layer mason.materials');
    expect(css).toContain("[data-mason-stone='jade-slate']");
    expect(css).toContain('color-scheme: light;');
    expect(css).toContain('--mason-canvas: #eef3ef;');

    // Surface provider automatically resolves light polarity for custom light stones
    const surfaceHtml = renderToStaticMarkup(
      h(
        MasonSurfaceProvider,
        { stone: 'jade-slate' },
        h(StoneFinishSelector),
      ),
    );
    expect(surfaceHtml).toContain('Jade Slate');
    expect(surfaceHtml).toContain('Celadon honed mineral');
    expect(surfaceHtml).toContain('data-mason-stone="jade-slate"');

    // Shader profile registry merges polarity defaults & overrides cleanly
    registerStoneShaderProfile('jade-slate', {
      roughness: 0.48,
      topColor: [0.84, 0.91, 0.86],
    });
    const shaderProfile = getStoneShaderProfile('jade-slate');
    expect(shaderProfile.isLight).toBe(1);
    expect(shaderProfile.roughness).toBe(0.48);
    expect(shaderProfile.topColor).toEqual([0.84, 0.91, 0.86]);

    // Built-in finishes cannot be unregistered
    expect(unregisterMasonStone('basalt')).toBe(false);
    expect(unregisterMasonStone('limestone')).toBe(false);
    expect(unregisterMasonStone('jade-slate')).toBe(true);
    expect(getCustomStonesStyleText()).toBe('');
    expect(onChange).toHaveBeenCalledTimes(2);
    unsub();
  });

  it('guards WebGL shader lifecycle against context loss, resize churn, and excessive GPU contexts', () => {
    const pkgRoot = fileURLToPath(new URL('..', import.meta.url));
    const shaderSrc = readFileSync(
      resolve(pkgRoot, 'src/components/StoneShaderSurface.tsx'),
      'utf8',
    );
    expect(shaderSrc).toContain('webglcontextlost');
    expect(shaderSrc).toContain('webglcontextrestored');
    expect(shaderSrc).toContain('MAX_LIVE_WEBGL_CONTEXTS');
    expect(shaderSrc).toContain('registerStoneShaderProfile');
  });
});

// ---------------------------------------------------------------------------
// 4. Complete i18n Locale System (zh-CN default, en-US, partial overrides)
// ---------------------------------------------------------------------------

describe('Mason UI — Internationalization (i18n) Locale & Message Overrides', () => {
  it('switches component aria labels and default copy cleanly to en-US via MasonProvider', () => {
    const html = renderToStaticMarkup(
      h(
        MasonProvider,
        { locale: 'en-US' },
        h(Alert, { title: 'Saved', onDismiss: () => {} }),
        h(AvatarGroup, {
          max: 1,
          members: [
            { id: '1', name: 'Ada' },
            { id: '2', name: 'Grace' },
            { id: '3', name: 'Linus' },
          ],
        }),
        h(Breadcrumbs, { items: [{ id: 'home', label: 'Home' }] }),
        h(Pagination, { page: 2, totalPages: 4, onChange: () => {} }),
        h(NumberField, { label: 'Workers', value: 2, onChange: () => {} }),
        h(ProgressBar, { value: 50 }),
        h(Spinner),
        h(ThemeToggle),
        h(ThemeModeSelector),
        h(StoneFinishSelector),
        h(SplitPane, { primary: 'A', secondary: 'B' }),
        h(CodeSlab, { code: 'const x = 1;' }),
        h(ApprovalCard, {
          title: 'Merge PR',
          details: 'git merge main',
        }),
        h(DiffViewer, {
          files: [{ path: 'src/app.ts', status: 'M', additions: 2, deletions: 1 }],
          diff: '+export const ok = true;',
          truncated: true,
        }),
        h(Table, {
          'aria-label': 'Empty ledger',
          columns: [{ id: 'name', label: 'Name', render: (r: { name: string }) => r.name }],
          rows: [],
        }),
        h(ListBox, { 'aria-label': 'Empty list', options: [] }),
      ),
    );

    expect(html).toContain('Dismiss alert');
    expect(html).toContain('2 more members');
    expect(html).toContain('Breadcrumb');
    expect(html).toContain('Pagination');
    expect(html).toContain('Previous page');
    expect(html).toContain('Next page');
    expect(html).toContain('Decrease');
    expect(html).toContain('Increase');
    expect(html).toContain('Progress');
    expect(html).toContain('Loading');
    expect(html).toContain('Switch to light mode');
    expect(html).toContain('Honed Basalt');
    expect(html).toContain('Honed Limestone');
    expect(html).toContain('Resize split pane');
    expect(html).toContain('Copy');
    expect(html).toContain('Approval required');
    expect(html).toContain('View action details');
    expect(html).toContain('Changed files (1)');
    expect(html).toContain('Truncated to first 80KB');
    expect(html).toContain('No records');
    expect(html).toContain('No options');
    // Zero accidental hardcoded Chinese leaked in en-US mode
    expect(html).not.toMatch(/[\u4e00-\u9fff]/);
  });

  it('supports partial message overrides while preserving remaining locale defaults', () => {
    const html = renderToStaticMarkup(
      h(
        MasonProvider,
        {
          locale: 'en-US',
          messages: {
            codeCopyText: 'Yank',
            approvalActionOrigin: 'Ready to Ship',
          },
        },
        h(CodeSlab, { code: 'echo ok' }),
        h(ApprovalCard, { title: 'Release', details: 'Check diff' }),
      ),
    );
    expect(html).toContain('Yank');
    expect(html).toContain('Ready to Ship');
    expect(html).toContain('View action details');
  });
});

// ---------------------------------------------------------------------------
// 5. Universal Ref Forwarding & Ref Utilities
// ---------------------------------------------------------------------------

describe('Mason UI — Universal Ref Forwarding Parity', () => {
  it('assignRef and mergeRefs synchronize callback refs and RefObjects cleanly', () => {
    const objRef = createRef<string>();
    const seen: (string | null)[] = [];
    const cbRef = (val: string | null) => seen.push(val);

    assignRef(objRef, 'node-1');
    expect(objRef.current).toBe('node-1');

    const merged = mergeRefs(objRef, cbRef, undefined, null);
    merged('node-2');
    expect(objRef.current).toBe('node-2');
    expect(seen).toEqual(['node-2']);

    merged(null);
    expect(objRef.current).toBeNull();
    expect(seen).toEqual(['node-2', null]);
  });

  it('exposes React forwardRef across all public DOM-bearing components', () => {
    const FORWARD_REF_SYMBOL = Symbol.for('react.forward_ref');
    const components: Record<string, unknown> = {
      Accordion,
      Alert,
      AppShell,
      ApprovalCard,
      Avatar,
      AvatarGroup,
      Badge,
      Breadcrumbs,
      Button,
      Calendar,
      Checkbox,
      CheckboxGroup,
      Cluster,
      CodeSlab,
      ComboBox,
      CommandPalette,
      ConsoleTrace,
      Container,
      CoveWell,
      DateField,
      DatePicker,
      DateRangePicker,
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
      Input,
      Kbd,
      ListBox,
      MasonNumber,
      MasonReveal,
      MasonStagePresence,
      MasonToaster,
      NativeSelect,
      NumberField,
      ObsidianSlab,
      PageHeader,
      Pagination,
      Panel,
      PanelBody,
      PanelFooter,
      PanelHeader,
      Popover,
      ProgressBar,
      ProgressCircle,
      Radio,
      RadioGroup,
      RailNav,
      RangeCalendar,
      ScrollArea,
      SearchField,
      Section,
      SegmentedControl,
      SelectField,
      Shortcut,
      Skeleton,
      Slider,
      Spacer,
      Spinner,
      SplitPane,
      Stack,
      StatusBeacon,
      StepDots,
      StoneCard,
      StoneFinishSelector,
      StoneKnob,
      StoneMeter,
      StoneShaderSurface,
      Surface,
      Switch,
      Tab,
      TabList,
      TabPanel,
      Table,
      Tabs,
      TagGroup,
      TelemetryCard,
      TelemetryGrid,
      TextArea,
      ThemeModeSelector,
      ThemeToggle,
      TimeField,
      ToggleButton,
      ToggleButtonGroup,
      Toolbar,
      ToolbarButton,
      ToolbarGroup,
      ToolbarSeparator,
      Tooltip,
      VStack,
    };

    for (const [name, comp] of Object.entries(components)) {
      const symbol = (comp as { $$typeof?: symbol } | null)?.$$typeof;
      expect(symbol, `${name} must support ref forwarding via forwardRef`).toBe(FORWARD_REF_SYMBOL);
    }
  });
});

// ---------------------------------------------------------------------------
// 6. Modular Minified CSS, Package Peer-Dependency Hygiene & RTL Logical Props
// ---------------------------------------------------------------------------

describe('Mason UI — Packaging, Minified Modular CSS & RTL Logical Contracts', () => {
  const pkgRoot = fileURLToPath(new URL('..', import.meta.url));

  it('keeps peer dependencies cleanly out of runtime dependencies to avoid split React Contexts', () => {
    const pkg = JSON.parse(readFileSync(resolve(pkgRoot, 'package.json'), 'utf8'));
    const runtimeDeps = Object.keys(pkg.dependencies ?? {});
    for (const peer of ['react', 'react-dom', 'react-aria-components', 'motion', 'lucide-react']) {
      expect(runtimeDeps, `${peer} must not be duplicated in dependencies`).not.toContain(peer);
      expect(pkg.peerDependencies).toHaveProperty(peer);
    }
    expect(pkg.exports).toHaveProperty('./styles/core.css');
    expect(pkg.publishConfig.exports).toHaveProperty('./styles/core.css');
  });

  it('emits minified dist/styles.css and compact modular dist/styles/core.css preserving modern CSS features', () => {
    const fullPath = resolve(pkgRoot, 'dist/styles.css');
    const corePath = resolve(pkgRoot, 'dist/styles/core.css');
    if (!existsSync(fullPath) || !existsSync(corePath)) return;

    const fullCss = readFileSync(fullPath, 'utf8');
    const coreCss = readFileSync(corePath, 'utf8');
    expect(statSync(fullPath).size).toBeLessThan(310_000);
    expect(statSync(corePath).size).toBeLessThan(110_000);

    for (const feature of [
      '@layer theme{',
      '@layer base;',
      '@layer mason.tokens{',
      '@layer utilities{',
      '@property --mason-rim-power',
      'light-dark(',
      'color-mix(',
      '::picker(select)',
      ':dir(rtl)',
      'inset-inline-start',
      'inset-inline-end',
    ]) {
      expect(fullCss, `minified dist/styles.css missing ${feature}`).toContain(feature);
    }
    expect(fullCss.indexOf('@layer base;')).toBeLessThan(fullCss.indexOf('@layer mason.tokens{'));
    expect(fullCss.indexOf('@layer mason.workbench{')).toBeLessThan(
      fullCss.indexOf('@layer utilities{'),
    );
    expect(coreCss).toContain('@layer theme,base,mason.tokens');
    expect(coreCss).toContain('@property --mason-rim-power');
  });

  it('uses CSS logical properties for RTL directionality across form, overlay, feedback, layout, and workbench stylesheets', () => {
    const stylesDir = resolve(pkgRoot, 'src/styles');
    expect(readFileSync(resolve(stylesDir, 'components/form.css'), 'utf8')).toContain(
      'inset-inline-end:',
    );
    expect(readFileSync(resolve(stylesDir, 'components/overlay.css'), 'utf8')).toContain(
      'margin-inline-start: 8px',
    );
    expect(readFileSync(resolve(stylesDir, 'components/feedback.css'), 'utf8')).toContain(
      'inset-inline-start: -26px',
    );
    expect(readFileSync(resolve(stylesDir, 'components/layout.css'), 'utf8')).toContain(
      'border-inline-start:',
    );
    expect(readFileSync(resolve(stylesDir, 'workbench.css'), 'utf8')).toContain(
      '.mason-shell-rail:dir(rtl)',
    );
  });
});

// ---------------------------------------------------------------------------
// 7. Worst-Case & Extreme Data Stress Resilience
// ---------------------------------------------------------------------------

describe('Mason UI — Worst-Case Data & Extreme Scale Resilience', () => {
  it('renders empty collections, max=0 AvatarGroup, unbreakable tokens, RTL text, emoji, and 1,000-row tables without throwing', () => {
    const unbreakable = 'supercalifragilisticexpialidocious'.repeat(8);
    const thousandRows = Array.from({ length: 1000 }, (_, i) => ({
      id: `row-${i}`,
      name: i === 0 ? `${unbreakable} 🪨 العربية` : `Specimen #${i}`,
      weight: (i * 13) % 97,
    }));

    const start = performance.now();
    const html = renderToStaticMarkup(
      h(
        'div',
        { dir: 'rtl' },
        h(AvatarGroup, { members: [], max: 0 }),
        h(AvatarGroup, {
          members: [
            { id: 'a', name: 'A' },
            { id: 'b', name: '🪨' },
          ],
          max: 0,
        }),
        h(TagGroup, { items: [] }),
        h(Accordion, { items: [] }),
        h(Breadcrumbs, { items: [] }),
        h(ProgressBar, { value: 999, max: 100 }),
        h(ProgressBar, { value: -50, max: 100 }),
        h(ProgressBar, { value: Number.NaN, min: 10, max: 100 }),
        h(StoneMeter, { value: 150, label: unbreakable }),
        h(EmptyState, { title: 'مرحبا بالعالم 🪨', description: unbreakable }),
        h(Table<(typeof thousandRows)[number]>, {
          'aria-label': 'Large dataset',
          rows: thousandRows,
          columns: [
            { id: 'name', label: 'Name', render: (r) => r.name },
            { id: 'weight', label: 'Weight', align: 'end', render: (r) => `${r.weight} kg` },
          ],
        }),
      ),
    );
    const elapsedMs = performance.now() - start;

    expect(html).toContain('Specimen #999');
    expect(html).toContain('مرحبا بالعالم');
    expect(html).toContain('aria-valuenow="100"');
    expect(html).toContain('aria-valuenow="0"');
    expect(elapsedMs).toBeLessThan(2000);
  });
});

// ---------------------------------------------------------------------------
// 8. Tailwind CSS v4 Core Engine (@theme, @utility, twMerge & Dual-Mode Build)
// ---------------------------------------------------------------------------

describe('Mason UI — Tailwind CSS v4 Core Engine & Dual-Mode Distribution', () => {
  const pkgRoot = fileURLToPath(new URL('..', import.meta.url));
  const stylesDir = resolve(pkgRoot, 'src/styles');

  it('resolves Tailwind + Mason token & physical material conflicts deterministically via extended twMerge cn()', () => {
    expect(
      cn('px-4 py-2 rounded-mason-md h-mason-md mason-extruded', 'px-8 rounded-full h-12 mason-carved'),
    ).toBe('py-2 px-8 rounded-full h-12 mason-carved');
    expect(cn('mason-is-carved', 'mason-is-extruded')).toBe('mason-is-extruded');
    expect(cn('mason-depth-morph', 'mason-selected-surface')).toBe('mason-selected-surface');
    expect(cn('text-mason-sm text-mason-muted', 'text-mason-lg text-mason-ink')).toBe(
      'text-mason-lg text-mason-ink',
    );
    expect(cn('bg-mason-canvas border-mason-border', 'bg-mason-surface border-mason-border-strong')).toBe(
      'bg-mason-surface border-mason-border-strong',
    );
    expect(cn('text-mason-muted', 'text-mason-rail-active-ink')).toBe('text-mason-rail-active-ink');
  });

  it('bridges Mason tokens through @theme inline and registers physical stone @utility primitives', () => {
    const themeCss = readFileSync(resolve(stylesDir, 'theme.css'), 'utf8');
    const utilitiesCss = readFileSync(resolve(stylesDir, 'utilities.css'), 'utf8');
    const pkg = JSON.parse(readFileSync(resolve(pkgRoot, 'package.json'), 'utf8'));

    expect(themeCss).toContain('@theme inline');
    for (const token of [
      '--color-mason-canvas:',
      '--color-mason-ink:',
      '--color-mason-border:',
      '--color-mason-rail-active-ink:',
      '--color-mason-rail-active-border:',
      '--color-mason-rail-hover:',
      '--color-mason-selection-border:',
      '--radius-mason-md:',
      '--spacing-mason-md:',
      '--text-mason-sm:',
      '--text-mason-md:',
      '--text-mason-lg:',
      '--font-mason-sans:',
    ]) {
      expect(themeCss).toContain(token);
    }

    for (const util of [
      '@utility mason-extruded',
      '@utility mason-extruded-primary',
      '@utility mason-extruded-danger',
      '@utility mason-extruded-pill',
      '@utility mason-carved',
      '@utility mason-depth-morph',
      '@utility mason-is-carved',
      '@utility mason-is-extruded',
      '@utility mason-sheet',
      '@utility mason-obsidian-slab',
      '@utility mason-selected-surface',
      '@utility mason-seam-b',
      '@utility mason-seam-t',
      '@utility mason-focus-ring',
    ]) {
      expect(utilitiesCss).toContain(util);
    }

    for (const exp of [
      './provider',
      './toolbar',
      './tailwind.css',
      './tailwind-core.css',
      './theme.css',
      './utilities.css',
      './layers.css',
    ]) {
      expect(pkg.exports).toHaveProperty(exp);
      expect(pkg.publishConfig.exports).toHaveProperty(exp);
    }
    expect(pkg.files).toEqual(expect.arrayContaining(['dist', 'src', 'public/theme-init.js', 'README.md']));
    expect(pkg.peerDependencies.tailwindcss).toBe('>=4.0.0');
    expect(pkg.peerDependenciesMeta.tailwindcss.optional).toBe(true);
  });

  it('emits dual-mode Tailwind v4 entry (dist/tailwind.css), lightweight core entry (dist/tailwind-core.css), and precompiled zero-Preflight standalone dist/styles.css', () => {
    const twPath = resolve(pkgRoot, 'dist/tailwind.css');
    const twCorePath = resolve(pkgRoot, 'dist/tailwind-core.css');
    const stylesPath = resolve(pkgRoot, 'dist/styles.css');
    const motionDtsPath = resolve(pkgRoot, 'dist/motion.d.ts');
    if (!existsSync(twPath) || !existsSync(twCorePath) || !existsSync(stylesPath)) return;

    const twCss = readFileSync(twPath, 'utf8');
    const twCoreCss = readFileSync(twCorePath, 'utf8');
    const stylesCss = readFileSync(stylesPath, 'utf8');

    // Tailwind v4 consumer entry ships @source + @theme inline + @utility without pulling tailwindcss itself
    expect(twCss).toContain('@source "./*.js";');
    expect(twCss).toContain('@theme inline');
    expect(twCss).toContain('@utility mason-extruded');
    expect(twCss).toContain('@utility mason-carved');
    expect(twCss).toContain('@utility mason-depth-morph');
    expect(twCss).toContain('@utility mason-sheet');
    expect(twCss).toContain('@utility mason-obsidian-slab');
    expect(twCss).not.toMatch(/^\s*@import\s+['"]tailwindcss/m);

    // Lightweight tailwind-core.css omits dates, collections, layout, materials, and workbench styles
    expect(twCoreCss).toContain('@source "./*.js";');
    expect(twCoreCss).toContain('@theme inline');
    expect(twCoreCss).toContain('--color-mason-rail-active-ink:');
    expect(twCoreCss).toContain('@utility mason-extruded-pill');
    expect(twCoreCss).toContain('.mason-btn');
    expect(twCoreCss).toContain('.mason-segmented');
    expect(twCoreCss).not.toContain('.mason-calendar');
    expect(twCoreCss).not.toContain('.mason-table');
    expect(twCoreCss).not.toContain('.mason-shell-rail');
    expect(twCoreCss).not.toContain('.mason-knob');
    expect(twCoreCss).not.toContain('.mason-split');
    expect(twCoreCss.length).toBeLessThan(twCss.length * 0.78);

    // motion.d.ts must NOT widen spring presets to motion-dom internal Transition types (Motion 15+ compat)
    if (existsSync(motionDtsPath)) {
      const motionDts = readFileSync(motionDtsPath, 'utf8');
      expect(motionDts).not.toContain('motion-dom');
      expect(motionDts).not.toContain(': Transition');
      expect(motionDts).toContain('readonly type: "spring"');
    }

    // Precompiled standalone bundle ships compiled @layer utilities + all Mason physical utilities, zero Preflight
    expect(stylesCss).toContain('@layer utilities');
    expect(stylesCss).toContain('.flex{display:flex}');
    expect(stylesCss).toContain('.mason-extruded{');
    expect(stylesCss).toContain('.mason-carved{');
    expect(stylesCss).toContain('.mason-depth-morph{');
    expect(stylesCss).toContain('.mason-sheet{');
    expect(stylesCss).toContain('.mason-obsidian-slab{');
    expect(stylesCss).not.toContain('@layer base{*,:after,:before,::backdrop{box-sizing:border-box;border:0 solid;margin:0;padding:0}}');
  });

  it('exposes MasonProvider, Kbd/Shortcut, and RailNav via dedicated subpath entries and renders RailNav with light-mode contrast tokens', async () => {
    const coreMod = await import('../src/core');
    const providerMod = await import('../src/entries/provider');
    const feedbackMod = await import('../src/entries/feedback');
    const navMod = await import('../src/entries/navigation');

    expect(coreMod.MasonProvider).toBe(MasonProvider);
    expect(providerMod.MasonProvider).toBe(MasonProvider);
    expect(feedbackMod.Kbd).toBe(Kbd);
    expect(feedbackMod.Shortcut).toBe(Shortcut);
    expect(navMod.RailNav).toBe(RailNav);

    const html = renderToStaticMarkup(
      h(RailNav, {
        value: 'general',
        size: 'sm',
        onChange: () => {},
        items: [
          { id: 'general', label: '通用' },
          { id: 'appearance', label: '外观' },
        ],
      }),
    );
    expect(html).toContain('data-slot="rail-nav"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('mason-extruded-pill');
    expect(html).toContain('text-mason-rail-active-ink');
    // Issue #6: vertical <nav> container must NOT clamp height with data-mason-control; items must keep shrink-0 + data-mason-control
    expect(html).toMatch(/<nav[^>]*data-slot="rail-nav"[^>]*data-size="sm"/);
    expect(html).not.toMatch(/<nav[^>]*data-mason-control=/);
    expect(html).toMatch(/<button[^>]*data-slot="item"[^>]*data-mason-control="sm"/);
    expect(html).toMatch(/<button[^>]*class="[^"]*shrink-0[^"]*"/);
  });

  it('implements Toolbar primitives (#7), ToggleButtonGroup Motion thumbs (#8), StepDots (#9), and SegmentedControl / Tabs upgrades (#10)', async () => {
    const navMod = await import('../src/entries/navigation');
    const toolbarMod = await import('../src/entries/toolbar');
    const feedbackMod = await import('../src/entries/feedback');

    expect(toolbarMod.Toolbar).toBe(Toolbar);
    expect(toolbarMod.ToolbarGroup).toBe(ToolbarGroup);
    expect(toolbarMod.ToolbarButton).toBe(ToolbarButton);
    expect(toolbarMod.ToolbarSeparator).toBe(ToolbarSeparator);
    expect(navMod.Toolbar).toBe(Toolbar);
    expect(navMod.StepDots).toBe(StepDots);
    expect(navMod.Stepper).toBe(Stepper);
    expect(feedbackMod.StepDots).toBe(StepDots);
    expect(Stepper).toBe(StepDots);

    // #7 Toolbar suite
    const toolbarHtml = renderToStaticMarkup(
      h(
        Toolbar,
        { 'aria-label': 'Format toolbar', size: 'xs', preventFocusOnPress: true },
        h(
          ToolbarGroup,
          { ariaLabel: 'Text style' },
          h(ToolbarButton, { isActive: true, isIconOnly: true, tooltip: 'Bold', shortcut: ['⌘', 'B'] }, 'B'),
          h(ToolbarButton, { isActive: false, isIconOnly: true, tooltip: 'Italic' }, 'I'),
        ),
        h(ToolbarSeparator, {}),
        h(ToolbarButton, { tooltip: 'Undo' }, 'Undo'),
      ),
    );
    expect(toolbarHtml).toContain('role="toolbar"');
    expect(toolbarHtml).toContain('data-slot="toolbar"');
    expect(toolbarHtml).toContain('data-size="xs"');
    expect(toolbarHtml).toContain('data-slot="toolbar-group"');
    expect(toolbarHtml).toContain('mason-carved');
    expect(toolbarHtml).toContain('data-slot="toolbar-button"');
    expect(toolbarHtml).toContain('aria-pressed="true"');
    expect(toolbarHtml).toContain('aria-pressed="false"');
    expect(toolbarHtml).toContain('mason-toolbar-thumb');
    expect(toolbarHtml).toContain('mason-extruded-pill');
    expect(toolbarHtml).toContain('text-mason-rail-active-ink');
    expect(toolbarHtml).toContain('data-slot="toolbar-separator"');
    expect(toolbarHtml).toContain('data-orientation="vertical"');

    // #8 ToggleButtonGroup single + multiple Motion thumbs
    const toggleHtml = renderToStaticMarkup(
      h(
        'div',
        null,
        h(
          ToggleButtonGroup,
          { selectionMode: 'single', selectedKeys: ['left'], size: 'xs', preventFocusOnPress: true },
          h(ToggleButton, { id: 'left' }, 'Left'),
          h(ToggleButton, { id: 'center' }, 'Center'),
        ),
        h(
          ToggleButtonGroup,
          { selectionMode: 'multiple', selectedKeys: ['bold', 'underline'], size: 'sm', preventFocusOnPress: true },
          h(ToggleButton, { id: 'bold' }, 'B'),
          h(ToggleButton, { id: 'italic' }, 'I'),
          h(ToggleButton, { id: 'underline' }, 'U'),
        ),
      ),
    );
    expect(toggleHtml).toContain('data-selection-mode="single"');
    expect(toggleHtml).toContain('data-selection-mode="multiple"');
    expect(toggleHtml).toContain('mason-toggle-thumb');
    expect(toggleHtml).toContain('mason-extruded-pill');
    expect(toggleHtml).toContain('text-mason-rail-active-ink');
    expect(toggleHtml.match(/mason-toggle-thumb/g)?.length).toBe(3);

    // #9 StepDots / Stepper
    const stepDotsHtml = renderToStaticMarkup(
      h(StepDots, {
        steps: [
          { id: 'welcome', label: 'Welcome' },
          { id: 'theme', label: 'Theme' },
          { id: 'finish', label: 'Finish' },
        ],
        value: 1,
        onStepChange: () => {},
        size: 'md',
      }),
    );
    expect(stepDotsHtml).toContain('data-slot="step-dots"');
    expect(stepDotsHtml).toContain('mason-carved');
    expect(stepDotsHtml).toContain('aria-current="step"');
    expect(stepDotsHtml).toContain('data-state="completed"');
    expect(stepDotsHtml).toContain('data-state="active"');
    expect(stepDotsHtml).toContain('data-state="upcoming"');
    expect(stepDotsHtml).toContain('--mason-emerald');

    // #10 SegmentedControl nullable value & iconOnly xs mode
    const segmentedNullHtml = renderToStaticMarkup(
      h(SegmentedControl<'left' | 'center' | 'right'>, {
        value: null,
        onChange: () => {},
        size: 'xs',
        iconOnly: true,
        preventFocusOnPress: true,
        options: [
          { id: 'left', icon: h('span', null, 'L'), ariaLabel: 'Align Left' },
          { id: 'center', icon: h('span', null, 'C'), ariaLabel: 'Align Center' },
          { id: 'right', icon: h('span', null, 'R'), ariaLabel: 'Align Right' },
        ],
      }),
    );
    expect(segmentedNullHtml).toContain('data-size="xs"');
    expect(segmentedNullHtml).toContain('data-icon-only=""');
    expect(segmentedNullHtml).toContain('aria-label="Align Left"');
    expect(segmentedNullHtml).not.toContain('data-mason-control="xs"');
    expect(segmentedNullHtml).not.toContain('mason-segmented-thumb');

    // #10 Tabs compact size="sm" + scrollable + endContent trailing slot
    const tabsCompactHtml = renderToStaticMarkup(
      h(
        Tabs,
        { size: 'sm', defaultSelectedKey: 'sheet-1' },
        h(
          TabList,
          {
            'aria-label': 'Worksheets',
            scrollable: true,
            endContent: h(Button, { size: 'sm', variant: 'ghost' }, '+ Sheet'),
          },
          h(Tab, { id: 'sheet-1' }, 'Sheet 1'),
          h(Tab, { id: 'sheet-2' }, 'Sheet 2'),
        ),
        h(TabPanel, { id: 'sheet-1' }, 'Grid 1'),
        h(TabPanel, { id: 'sheet-2' }, 'Grid 2'),
      ),
    );
    expect(tabsCompactHtml).toContain('data-size="sm"');
    expect(tabsCompactHtml).toContain('data-slot="tab-bar"');
    expect(tabsCompactHtml).toContain('data-scrollable=""');
    expect(tabsCompactHtml).toContain('data-slot="end-content"');
    expect(tabsCompactHtml).toContain('+ Sheet');
    expect(tabsCompactHtml).toContain('h-[30px]');
  });
});
