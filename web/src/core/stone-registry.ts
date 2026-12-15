import { useSyncExternalStore } from 'react';

export type MasonStoneFinish = 'basalt' | 'limestone' | (string & {});

export interface MasonStoneDefinition {
  /** Unique stone identifier used in `data-mason-stone="<id>"`. */
  id: string;
  /** Surface light/dark polarity used to resolve contrast tokens & overlay themes. */
  polarity: 'light' | 'dark';
  /** Optional display label (e.g. "青玉石" / "Honed Slate"). */
  label?: string;
  /** Optional description hint shown in selectors. */
  hint?: string;
  /** Optional CSS custom properties injected inside `@layer mason.materials`. */
  tokens?: Record<string, string>;
}

const BUILTIN_STONES: readonly MasonStoneDefinition[] = [
  {
    id: 'basalt',
    polarity: 'dark',
    label: '精磨黑石',
    hint: '哑光火山玄武岩 · 釉白按键',
  },
  {
    id: 'limestone',
    polarity: 'light',
    label: '精磨白石',
    hint: '温润白瓷石灰岩 · 黑曜主键',
  },
];

const stoneRegistry = new Map<string, MasonStoneDefinition>(
  BUILTIN_STONES.map((def) => [def.id, def]),
);

const stoneListeners = new Set<() => void>();
let stonesSnapshot: readonly MasonStoneDefinition[] = Array.from(stoneRegistry.values());

function notifyStoneListeners() {
  stonesSnapshot = Array.from(stoneRegistry.values());
  stoneListeners.forEach((fn) => fn());
}

const STYLE_ELEMENT_ATTR = 'data-mason-custom-stones';

function sanitizeStoneId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '');
}

function buildCustomStonesCss(): string {
  const blocks: string[] = [];
  for (const def of stoneRegistry.values()) {
    if (def.id === 'basalt' || def.id === 'limestone') continue;
    const safeId = sanitizeStoneId(def.id);
    if (!safeId) continue;
    const decls: string[] = [`color-scheme: ${def.polarity};`];
    if (def.tokens) {
      for (const [key, value] of Object.entries(def.tokens)) {
        if (!key.startsWith('--') || !value) continue;
        decls.push(`${key}: ${value};`);
      }
    }
    blocks.push(
      `[data-mason-stone='${safeId}'] {\n  ${decls.join('\n  ')}\n}`,
    );
  }
  if (blocks.length === 0) return '';
  return `@layer mason.materials {\n${blocks.join('\n')}\n}`;
}

function syncCustomStonesStyleTag() {
  if (typeof document === 'undefined' || !document.head) return;
  const css = buildCustomStonesCss();
  let styleEl = document.head.querySelector<HTMLStyleElement>(
    `style[${STYLE_ELEMENT_ATTR}]`,
  );
  if (!css) {
    styleEl?.remove();
    return;
  }
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.setAttribute(STYLE_ELEMENT_ATTR, 'true');
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = css;
}

/**
 * Registers a custom architectural stone finish at runtime.
 * Automatically updates polarity resolution (`isLightStoneFinish`) and injects
 * scoped CSS custom properties inside `@layer mason.materials` when running in a browser.
 */
export function registerMasonStone(definition: MasonStoneDefinition): MasonStoneDefinition {
  const id = sanitizeStoneId(definition.id);
  if (!id) {
    throw new Error('registerMasonStone: stone id must contain alphanumeric, "-" or "_" characters.');
  }
  const normalized: MasonStoneDefinition = { ...definition, id };
  stoneRegistry.set(id, normalized);
  syncCustomStonesStyleTag();
  notifyStoneListeners();
  return normalized;
}

/** Unregisters a previously registered custom stone (built-in basalt/limestone cannot be removed). */
export function unregisterMasonStone(id: string): boolean {
  if (id === 'basalt' || id === 'limestone') return false;
  const removed = stoneRegistry.delete(id);
  if (removed) {
    syncCustomStonesStyleTag();
    notifyStoneListeners();
  }
  return removed;
}

export function getMasonStoneDefinition(stone?: string | null): MasonStoneDefinition | undefined {
  if (!stone) return undefined;
  return stoneRegistry.get(stone);
}

export function listMasonStones(): MasonStoneDefinition[] {
  return Array.from(stoneRegistry.values());
}

export function subscribeMasonStones(listener: () => void): () => void {
  stoneListeners.add(listener);
  return () => {
    stoneListeners.delete(listener);
  };
}

function getStonesSnapshot(): readonly MasonStoneDefinition[] {
  return stonesSnapshot;
}

/** Subscribes reactively to the registered Mason stone finishes list (SSR-safe). */
export function useMasonStones(): readonly MasonStoneDefinition[] {
  return useSyncExternalStore(subscribeMasonStones, getStonesSnapshot, getStonesSnapshot);
}

/** Returns the `@layer mason.materials` CSS string for registered custom stones (for SSR style injection). */
export function getCustomStonesStyleText(): string {
  return buildCustomStonesCss();
}

export function isLightStoneFinish(stone?: string | null): boolean {
  if (!stone) return false;
  const def = stoneRegistry.get(stone);
  if (def) return def.polarity === 'light';
  return stone === 'limestone';
}
