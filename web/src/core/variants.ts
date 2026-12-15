import { cn, type ClassValue } from './cn';

type VariantOptionMap = Record<string, ClassValue>;
export type VariantSchema = Record<string, VariantOptionMap>;

type BooleanOrKey<T> = T extends 'true' | 'false' ? boolean : T;

export type VariantSelection<S extends VariantSchema> = {
  [K in keyof S]?: BooleanOrKey<Extract<keyof S[K], string>>;
};

export interface CompoundVariantRule<S extends VariantSchema> {
  when: VariantSelection<S>;
  className: ClassValue;
}

export interface VariantConfig<S extends VariantSchema> {
  base?: ClassValue;
  variants?: S;
  compoundVariants?: CompoundVariantRule<S>[];
  defaultVariants?: VariantSelection<S>;
}

function normalizeVariantKey(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  return String(value);
}

/**
 * Lightweight, zero-dependency variant recipe engine (inspired by CVA & tailwind-variants)
 * tailored for pure CSS / BEM + semantic data-attribute design systems.
 */
export function createVariants<S extends VariantSchema>(config: VariantConfig<S>) {
  return (selection?: VariantSelection<S> & { className?: ClassValue }): string => {
    const merged: Record<string, unknown> = {
      ...(config.defaultVariants ?? {}),
      ...(selection ?? {}),
    };

    const classes: ClassValue[] = [config.base];

    if (config.variants) {
      for (const key of Object.keys(config.variants)) {
        const val = normalizeVariantKey(merged[key]);
        if (val !== undefined && key in config.variants) {
          classes.push(config.variants[key][val]);
        }
      }
    }

    if (config.compoundVariants) {
      for (const rule of config.compoundVariants) {
        const matches = Object.entries(rule.when).every(
          ([k, expected]) => normalizeVariantKey(merged[k]) === normalizeVariantKey(expected),
        );
        if (matches) {
          classes.push(rule.className);
        }
      }
    }

    if (selection?.className) {
      classes.push(selection.className);
    }

    return cn(...classes);
  };
}

export type SlotMap<TSlots extends string> = Record<TSlots, ClassValue>;
export type SlotVariantSchema<TSlots extends string> = Record<
  string,
  Record<string, Partial<SlotMap<TSlots>>>
>;

export interface SlotVariantConfig<
  TSlots extends string,
  S extends SlotVariantSchema<TSlots>,
> {
  slots: SlotMap<TSlots>;
  variants?: S;
  defaultVariants?: {
    [K in keyof S]?: BooleanOrKey<Extract<keyof S[K], string>>;
  };
}

/**
 * Multi-slot variant recipe engine (HeroUI Slot Variants pattern).
 * Returns a function producing typed per-slot class builders with automatic `classNames` override merging.
 */
export function createSlotVariants<
  TSlots extends string,
  S extends SlotVariantSchema<TSlots> = Record<string, never>,
>(config: SlotVariantConfig<TSlots, S>) {
  type Selection = {
    [K in keyof S]?: BooleanOrKey<Extract<keyof S[K], string>>;
  };

  return (
    selection?: Selection,
    overrides?: Partial<Record<TSlots, ClassValue>>,
  ): Record<TSlots, (extra?: ClassValue) => string> => {
    const merged: Record<string, unknown> = {
      ...(config.defaultVariants ?? {}),
      ...(selection ?? {}),
    };

    const result = {} as Record<TSlots, (extra?: ClassValue) => string>;
    const slotKeys = Object.keys(config.slots) as TSlots[];

    for (const slot of slotKeys) {
      const slotParts: ClassValue[] = [config.slots[slot]];
      if (config.variants) {
        for (const variantKey of Object.keys(config.variants)) {
          const val = normalizeVariantKey(merged[variantKey]);
          if (val !== undefined) {
            const slotOverride = config.variants[variantKey]?.[val]?.[slot];
            if (slotOverride) slotParts.push(slotOverride);
          }
        }
      }
      if (overrides?.[slot]) {
        slotParts.push(overrides[slot]);
      }
      result[slot] = (extra?: ClassValue) => cn(...slotParts, extra);
    }

    return result;
  };
}
