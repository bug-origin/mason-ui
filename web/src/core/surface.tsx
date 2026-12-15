import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { isLightStoneFinish, type MasonStoneFinish } from './stone-registry';

export { isLightStoneFinish, type MasonStoneFinish };
export type MasonControlSize = 'sm' | 'md' | 'lg';
export type MasonSurfaceTheme = 'light' | 'dark';

export interface MasonSurfaceContextValue {
  /** Active carved stone finish inherited by descendants and portaled overlays. */
  stone?: MasonStoneFinish;
  /** Explicit scoped color-scheme theme inherited by descendants and portaled overlays. */
  theme?: MasonSurfaceTheme;
  /** Default control height tier inherited by nested inputs/buttons (e.g. `'lg'` inside StoneCard). */
  controlSize?: MasonControlSize;
}

const MasonSurfaceContext = createContext<MasonSurfaceContextValue>({});

export interface MasonSurfaceProviderProps extends MasonSurfaceContextValue {
  children: ReactNode;
}

/**
 * Propagates architectural stone finish (`basalt` / `limestone`), theme polarity,
 * and default control density down React subtrees — including Portaled overlays
 * (`Select`, `DropdownMenu`, `Popover`, `Dialog`, `Drawer`) with zero DOM querying.
 */
export function MasonSurfaceProvider({
  stone,
  theme,
  controlSize,
  children,
}: MasonSurfaceProviderProps) {
  const parent = useContext(MasonSurfaceContext);

  const value = useMemo<MasonSurfaceContextValue>(() => {
    const resolvedStone = stone ?? parent.stone;
    const resolvedTheme =
      theme ??
      (stone ? (isLightStoneFinish(stone) ? 'light' : 'dark') : parent.theme);
    const resolvedSize = controlSize ?? parent.controlSize;
    return {
      stone: resolvedStone,
      theme: resolvedTheme,
      controlSize: resolvedSize,
    };
  }, [stone, theme, controlSize, parent.stone, parent.theme, parent.controlSize]);

  return <MasonSurfaceContext.Provider value={value}>{children}</MasonSurfaceContext.Provider>;
}

export function useMasonSurface(): MasonSurfaceContextValue {
  return useContext(MasonSurfaceContext);
}

/**
 * Returns standard `data-mason-stone` and `data-mason-theme` attributes for portaled overlays
 * so any overlay automatically adopts its ancestor stone finish and polarity.
 */
export function getMasonSurfaceAttributes(
  surface: Pick<MasonSurfaceContextValue, 'stone' | 'theme'>,
): Record<string, string | undefined> {
  return {
    'data-mason-stone': surface.stone,
    'data-mason-theme': surface.theme,
  };
}
