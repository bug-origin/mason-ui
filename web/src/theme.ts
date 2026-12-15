import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type MasonThemePreference = 'system' | 'light' | 'dark';
export type MasonResolvedTheme = 'light' | 'dark';
export type MasonStoneTheme = 'basalt' | 'limestone' | (string & {});

const STONE_STORAGE_KEY = 'mason-stone-finish';
const STONE_EVENT_NAME = 'mason:stone-change';
const SERVER_DEFAULT_STONE: MasonStoneTheme = 'basalt';
const SERVER_DEFAULT_PREFERENCE: MasonThemePreference = 'system';
const SERVER_DEFAULT_SCHEME: MasonResolvedTheme = 'dark';

export function getMasonStoneFinish(): MasonStoneTheme {
  if (typeof localStorage === 'undefined') return SERVER_DEFAULT_STONE;
  try {
    const v = localStorage.getItem(STONE_STORAGE_KEY);
    if (v && v.trim()) return v;
  } catch {
    /* ignore storage errors */
  }
  return SERVER_DEFAULT_STONE;
}

function applyDocumentStone(finish: MasonStoneTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-mason-stone', finish);
}

export function setMasonStoneFinish(finish: MasonStoneTheme) {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STONE_STORAGE_KEY, finish);
    } catch {
      /* ignore */
    }
  }
  applyDocumentStone(finish);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<MasonStoneTheme>(STONE_EVENT_NAME, { detail: finish }));
  }
}

function subscribeStoneFinish(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STONE_STORAGE_KEY) {
      onStoreChange();
    }
  };
  const onCustom = () => onStoreChange();
  window.addEventListener('storage', onStorage);
  window.addEventListener(STONE_EVENT_NAME, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(STONE_EVENT_NAME, onCustom);
  };
}

function getServerStoneFinish(): MasonStoneTheme {
  return SERVER_DEFAULT_STONE;
}

export function useMasonStone() {
  const finish = useSyncExternalStore(
    subscribeStoneFinish,
    getMasonStoneFinish,
    getServerStoneFinish,
  );

  useEffect(() => {
    applyDocumentStone(finish);
  }, [finish]);

  const setFinish = useCallback((next: MasonStoneTheme) => {
    setMasonStoneFinish(next);
  }, []);

  return { finish, setFinish };
}

export interface MasonThemeConfig {
  storageKey?: string;
  eventName?: string;
  lightThemeColor?: string;
  darkThemeColor?: string;
}

const config: Required<MasonThemeConfig> = {
  storageKey: 'color-scheme',
  eventName: 'mason:theme-change',
  lightThemeColor: '#f3f3f1',
  darkThemeColor: '#131418',
};

const secondaryEvents = new Set<string>(['mason:theme-change']);

export function configureMasonTheme(next: MasonThemeConfig) {
  if (next.storageKey) config.storageKey = next.storageKey;
  if (next.eventName) {
    config.eventName = next.eventName;
    secondaryEvents.add(next.eventName);
  }
  if (next.lightThemeColor) config.lightThemeColor = next.lightThemeColor;
  if (next.darkThemeColor) config.darkThemeColor = next.darkThemeColor;
}

export function getMasonThemePreference(): MasonThemePreference {
  if (typeof localStorage === 'undefined') return 'system';
  try {
    const value = localStorage.getItem(config.storageKey);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    /* ignore storage errors */
  }
  return 'system';
}

export function getSystemColorScheme(): MasonResolvedTheme {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
}

export function resolveMasonTheme(
  preference: MasonThemePreference,
  systemScheme: MasonResolvedTheme = getSystemColorScheme(),
): MasonResolvedTheme {
  return preference === 'system' ? systemScheme : preference;
}

function applyDocumentScheme(
  preference: MasonThemePreference,
  systemScheme: MasonResolvedTheme,
) {
  if (typeof document === 'undefined') return;
  const metaValue = preference === 'system' ? 'light dark' : preference;
  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta && document.head) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'color-scheme');
    document.head.appendChild(meta);
  }
  if (meta) meta.setAttribute('content', metaValue);

  const resolved = resolveMasonTheme(preference, systemScheme);
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) {
    themeColor.setAttribute(
      'content',
      resolved === 'dark' ? config.darkThemeColor : config.lightThemeColor,
    );
  }
}

export function setMasonTheme(preference: MasonThemePreference) {
  if (typeof localStorage !== 'undefined') {
    try {
      if (preference === 'system') {
        localStorage.removeItem(config.storageKey);
      } else {
        localStorage.setItem(config.storageKey, preference);
      }
    } catch {
      /* still apply to document even if storage is blocked */
    }
  }
  const sys = getSystemColorScheme();
  applyDocumentScheme(preference, sys);
  if (typeof window !== 'undefined') {
    for (const eventName of secondaryEvents) {
      window.dispatchEvent(
        new CustomEvent<MasonThemePreference>(eventName, { detail: preference }),
      );
    }
  }
}

export function toggleMasonTheme(
  currentPreference: MasonThemePreference = getMasonThemePreference(),
): MasonThemePreference {
  const sys = getSystemColorScheme();
  const resolved = resolveMasonTheme(currentPreference, sys);
  const target: MasonResolvedTheme = resolved === 'dark' ? 'light' : 'dark';
  const next: MasonThemePreference = target === sys ? 'system' : target;
  setMasonTheme(next);
  return next;
}

function subscribeThemePreference(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === config.storageKey) {
      onStoreChange();
    }
  };
  const onCustom = () => onStoreChange();
  window.addEventListener('storage', onStorage);
  for (const eventName of secondaryEvents) {
    window.addEventListener(eventName, onCustom);
  }
  return () => {
    window.removeEventListener('storage', onStorage);
    for (const eventName of secondaryEvents) {
      window.removeEventListener(eventName, onCustom);
    }
  };
}

function subscribeSystemColorScheme(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  mql.addEventListener('change', onStoreChange);
  return () => {
    mql.removeEventListener('change', onStoreChange);
  };
}

function getServerThemePreference(): MasonThemePreference {
  return SERVER_DEFAULT_PREFERENCE;
}

function getServerSystemScheme(): MasonResolvedTheme {
  return SERVER_DEFAULT_SCHEME;
}

export function useMasonTheme() {
  const preference = useSyncExternalStore(
    subscribeThemePreference,
    getMasonThemePreference,
    getServerThemePreference,
  );
  const systemScheme = useSyncExternalStore(
    subscribeSystemColorScheme,
    getSystemColorScheme,
    getServerSystemScheme,
  );

  const resolved = resolveMasonTheme(preference, systemScheme);

  useEffect(() => {
    applyDocumentScheme(preference, systemScheme);
  }, [preference, systemScheme]);

  const setPreference = useCallback((next: MasonThemePreference) => {
    setMasonTheme(next);
  }, []);

  const toggleQuickTheme = useCallback(() => {
    toggleMasonTheme(preference);
  }, [preference]);

  return {
    preference,
    systemScheme,
    resolved,
    setPreference,
    toggleQuickTheme,
  };
}

/** Inline-safe bootstrap string for SSR frameworks if external script loading is undesired. */
export const MASON_THEME_INIT_SCRIPT =
  "(()=>{try{var s=localStorage.getItem('color-scheme'),c=s==='light'||s==='dark'?s:'light dark',m=document.querySelector('meta[name=\"color-scheme\"]');if(m)m.setAttribute('content',c);var d=c==='dark'||(c==='light dark'&&matchMedia('(prefers-color-scheme: dark)').matches),t=document.querySelector('meta[name=\"theme-color\"]');if(t)t.setAttribute('content',d?'#131418':'#f3f3f1')}catch{}})();";
