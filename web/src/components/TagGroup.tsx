import { forwardRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { masonSpringCeramic, masonSpringStone } from '../motion';
import {
  cn,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type SlotClassNames,
} from '../core';

export type MasonTagTone = 'neutral' | 'stone' | 'emerald' | 'amber' | 'lavender' | 'rose';
export type TagGroupSlot = 'root' | 'label' | 'list' | 'tag' | 'remove';

export interface TagItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  tone?: MasonTagTone;
  disabled?: boolean;
}

export interface TagGroupProps {
  label?: ReactNode;
  items: readonly TagItem[];
  /** Controlled set of selected tag IDs (enables interactive filter toggle when paired with `onToggle`). */
  selectedIds?: readonly string[];
  onToggle?: (id: string) => void;
  /** Enables removable close buttons with smooth `popLayout` sibling glide. */
  onRemove?: (id: string) => void;
  ariaLabel?: string;
  className?: string;
  classNames?: SlotClassNames<TagGroupSlot>;
}

function TagChip({
  item,
  selected,
  selectable,
  onToggle,
  onRemove,
  classNames,
}: {
  item: TagItem;
  selected: boolean;
  selectable: boolean;
  onToggle?: (id: string) => void;
  onRemove?: (id: string) => void;
  classNames?: SlotClassNames<TagGroupSlot>;
}) {
  const messages = useMasonMessages();
  const tone = item.tone ?? 'neutral';
  const isRaised = selected || tone === 'stone';
  const lightRef = useCarvedPointerLight<HTMLSpanElement>({
    disabled: Boolean(item.disabled) || isRaised || tone !== 'neutral' || (!selectable && !onRemove),
    trackFocus: false,
    restEdge: 'top',
  });

  return (
    <motion.span
      ref={lightRef}
      layout
      data-slot="tag"
      data-tone={tone}
      data-mason-depth={isRaised ? 'raised' : 'carved'}
      data-selected={selected ? '' : undefined}
      initial={{ opacity: 0, transform: 'scale(0.9)' }}
      animate={{ opacity: 1, transform: 'scale(1)' }}
      exit={{ opacity: 0, transform: 'scale(0.88)' }}
      whileTap={
        selectable && !item.disabled
          ? { transform: 'translateY(0.5px) scale(0.955)' }
          : undefined
      }
      transition={{ layout: masonSpringStone, ...masonSpringCeramic }}
      className={cn(
        'mason-tag inline-flex items-center h-7 rounded-mason-sm text-[12px] overflow-hidden',
        `mason-tag--${tone}`,
        selectable && 'is-selectable',
        isRaised ? 'font-semibold' : 'font-medium',
        selected && 'is-selected',
        item.disabled && 'is-disabled',
        classNames?.tag,
      )}
    >
      {selectable ? (
        <button
          type="button"
          className="mason-tag-btn inline-flex items-center gap-[5px] h-full px-2.5 border-0 bg-transparent text-inherit [font:inherit] cursor-pointer"
          aria-pressed={selected}
          disabled={item.disabled}
          onClick={() => onToggle?.(item.id)}
        >
          {item.icon && (
            <span className="mason-tag-icon inline-flex items-center" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span>{item.label}</span>
        </button>
      ) : (
        <span className="mason-tag-text inline-flex items-center gap-[5px] h-full px-2.5 border-0 bg-transparent text-inherit [font:inherit]">
          {item.icon && (
            <span className="mason-tag-icon inline-flex items-center" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span>{item.label}</span>
        </span>
      )}
      {onRemove && !item.disabled && (
        <button
          type="button"
          data-slot="remove"
          className={slotClass(
            'mason-tag-remove inline-grid place-items-center size-[22px] me-[3px] border-0 rounded-mason-xs bg-transparent text-inherit opacity-70 cursor-pointer',
            classNames,
            'remove',
          )}
          aria-label={messages.tagRemove(typeof item.label === 'string' ? item.label : item.id)}
          onClick={() => onRemove(item.id)}
        >
          <X size={11} aria-hidden="true" />
        </button>
      )}
    </motion.span>
  );
}

export const TagGroup = forwardRef<HTMLDivElement, TagGroupProps>(function TagGroup(
  {
    label,
    items,
    selectedIds,
    onToggle,
    onRemove,
    ariaLabel,
    className,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const selectable = Boolean(onToggle);

  return (
    <div
      ref={ref}
      data-slot="tag-group"
      className={cn('mason-tag-group flex flex-col gap-2', classNames?.root, className)}
    >
      {label && (
        <span data-slot="label" className={slotClass('mason-label', classNames, 'label')}>
          {label}
        </span>
      )}
      <div
        data-slot="list"
        className={slotClass('mason-tag-list flex flex-wrap gap-[7px]', classNames, 'list')}
        role="group"
        aria-label={typeof label === 'string' ? label : ariaLabel ?? messages.tagGroupAriaLabel}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((item) => (
            <TagChip
              key={item.id}
              item={item}
              selected={selectedIds?.includes(item.id) ?? false}
              selectable={selectable}
              onToggle={onToggle}
              onRemove={onRemove}
              classNames={classNames}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
});
