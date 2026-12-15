import { extendTailwindMerge } from 'tailwind-merge';

export type ClassValue = string | number | boolean | null | undefined | ClassValue[];

const MASON_DEPTH_UTILITIES = [
  'mason-extruded',
  'mason-extruded-primary',
  'mason-extruded-danger',
  'mason-extruded-pill',
  'mason-carved',
  'mason-depth-morph',
  'mason-extrude-morph',
  'mason-sheet',
  'mason-obsidian-slab',
  'mason-selected-surface',
] as const;

const twMergeMason = extendTailwindMerge<'mason-depth' | 'mason-depth-state'>({
  extend: {
    classGroups: {
      'mason-depth': [...MASON_DEPTH_UTILITIES],
      'mason-depth-state': ['mason-is-carved', 'mason-is-extruded'],
      rounded: [{ 'rounded-mason': ['xs', 'sm', 'md', 'lg', 'panel'] }],
      h: [{ 'h-mason': ['sm', 'md', 'lg', 'control'] }],
      w: [{ 'w-mason': ['sm', 'md', 'lg', 'control'] }],
      'min-h': [{ 'min-h-mason': ['sm', 'md', 'lg', 'control'] }],
      px: [{ 'px-mason': ['px-sm', 'px-md', 'px-lg'] }],
      'font-size': [{ 'text-mason': ['sm', 'md', 'lg'] }],
    },
  },
});

function flattenClassValues(inputs: ClassValue[], out: string[]) {
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === 'string' || typeof input === 'number') {
      const trimmed = String(input).trim();
      if (trimmed) out.push(trimmed);
    } else if (Array.isArray(input)) {
      flattenClassValues(input, out);
    }
  }
}

/**
 * Composes conditional CSS & Tailwind CSS v4 class strings with conflict-free `tailwind-merge`
 * resolution (including custom Mason physical material utilities and token scales).
 */
export function cn(...inputs: ClassValue[]): string {
  const flat: string[] = [];
  flattenClassValues(inputs, flat);
  if (flat.length === 0) return '';
  return twMergeMason(flat.join(' '));
}

/**
 * Strongly typed slot-level className overrides (HeroUI `classNames` pattern).
 */
export type SlotClassNames<TSlot extends string> = Partial<Record<TSlot, string>>;

/**
 * Merges base slot class with consumer slot override cleanly via `twMerge`.
 */
export function slotClass<TSlot extends string>(
  base: string,
  classNames: SlotClassNames<TSlot> | undefined,
  slot: TSlot,
  extra?: ClassValue,
): string {
  return cn(base, classNames?.[slot], extra);
}
