export type ClassValue = string | number | boolean | null | undefined | ClassValue[];

/**
 * Composes conditional CSS class strings cleanly without external runtime overhead.
 */
export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === 'string' || typeof input === 'number') {
      const trimmed = String(input).trim();
      if (trimmed) out.push(trimmed);
    } else if (Array.isArray(input)) {
      const nested = cn(...input);
      if (nested) out.push(nested);
    }
  }
  return out.join(' ');
}

/**
 * Strongly typed slot-level className overrides (HeroUI `classNames` pattern).
 */
export type SlotClassNames<TSlot extends string> = Partial<Record<TSlot, string>>;

/**
 * Merges base slot class with consumer slot override cleanly.
 */
export function slotClass<TSlot extends string>(
  base: string,
  classNames: SlotClassNames<TSlot> | undefined,
  slot: TSlot,
  extra?: ClassValue,
): string {
  return cn(base, classNames?.[slot], extra);
}
