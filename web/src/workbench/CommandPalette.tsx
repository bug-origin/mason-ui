import { forwardRef, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { cn, useMasonMessages } from '../core';
import { Dialog } from '../components/Dialog';
import { Kbd } from '../components/Kbd';

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  group?: string;
  keywords?: string[];
  icon?: ReactNode;
  shortcut?: string[];
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: readonly CommandItem[];
  placeholder?: string;
  emptyText?: string;
  ariaLabel?: string;
  footerHint?: ReactNode;
}

export const CommandPalette = forwardRef<HTMLElement, CommandPaletteProps>(function CommandPalette(
  { open, onClose, items, placeholder, emptyText, ariaLabel, footerHint },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedPlaceholder = placeholder ?? messages.commandPlaceholder;
  const resolvedEmpty = emptyText ?? messages.commandEmpty;
  const resolvedAriaLabel = ariaLabel ?? messages.commandAriaLabel;
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const haystack = [
        item.label,
        item.description ?? '',
        item.group ?? '',
        ...(item.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const groupName = item.group ?? messages.commandDefaultGroup;
      const bucket = map.get(groupName) ?? [];
      bucket.push({ item, flatIndex });
      map.set(groupName, bucket);
    });
    return Array.from(map.entries());
  }, [filtered, messages.commandDefaultGroup]);

  function selectItem(item: CommandItem) {
    if (item.disabled) return;
    onClose();
    item.onSelect();
  }

  return (
    <Dialog
      ref={ref}
      open={open}
      onClose={onClose}
      ariaLabel={resolvedAriaLabel}
      instant
      showCloseButton={false}
      size="md"
      dialogClassName="mason-command-dialog p-0"
      bodyClassName="mason-command-body p-0 flex flex-col overflow-hidden"
    >
      <div className="mason-command-search flex items-center gap-2.5 px-[15px] py-[13px] border-b border-mason-border bg-mason-well-soft">
        <Search
          size={15}
          className="mason-command-search-icon text-mason-muted shrink-0"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedPlaceholder}
          className="mason-command-input flex-1 min-w-0 border-0 bg-transparent text-mason-ink font-mason-sans text-[13.5px] outline-none placeholder:text-mason-placeholder"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (!filtered.length) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((idx) => (idx + 1) % filtered.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((idx) => (idx - 1 + filtered.length) % filtered.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              const chosen = filtered[activeIndex];
              if (chosen) selectItem(chosen);
            }
          }}
        />
        <Kbd>ESC</Kbd>
      </div>

      <div
        className="mason-command-list max-h-[340px] overflow-y-auto p-2"
        role="listbox"
        aria-label={resolvedAriaLabel}
      >
        {grouped.length === 0 ? (
          <div className="mason-command-empty px-4 py-7 text-center text-[12.5px] text-mason-muted">
            {resolvedEmpty}
          </div>
        ) : (
          grouped.map(([groupName, entries]) => (
            <div key={groupName} className="mason-command-group">
              <div className="mason-command-group-label px-[9px] pt-[3px] pb-[5px] text-[10.5px] font-semibold tracking-[0.04em] uppercase text-mason-muted">
                {groupName}
              </div>
              {entries.map(({ item, flatIndex }) => {
                const isActive = flatIndex === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    disabled={item.disabled}
                    className={cn(
                      'mason-command-item w-full flex items-center gap-2.5 px-2.5 py-2 border rounded-mason-sm text-start cursor-pointer disabled:opacity-[var(--mason-disabled-opacity)] disabled:cursor-not-allowed',
                      isActive
                        ? 'is-active bg-mason-hover border-mason-border-strong text-mason-ink'
                        : 'border-transparent bg-transparent text-mason-body',
                    )}
                    onMouseEnter={() => setActiveIndex(flatIndex)}
                    onClick={() => selectItem(item)}
                  >
                    {item.icon && (
                      <span
                        className={cn(
                          'mason-command-item-icon inline-grid place-items-center size-6 rounded-mason-xs bg-mason-well border border-mason-border shrink-0',
                          isActive ? 'text-mason-ink' : 'text-mason-muted',
                        )}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="mason-command-item-text flex-1 min-w-0">
                      <strong className="block text-[12.5px] font-semibold text-mason-ink leading-[1.3]">
                        {item.label}
                      </strong>
                      {item.description && (
                        <small className="block mt-0.5 text-[11px] text-mason-muted truncate">
                          {item.description}
                        </small>
                      )}
                    </span>
                    {item.shortcut && (
                      <span className="mason-command-item-keys inline-flex items-center gap-[3px]">
                        {item.shortcut.map((k, i) => (
                          <Kbd key={`${k}-${i}`}>{k}</Kbd>
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="mason-command-footer flex items-center gap-3.5 px-3.5 py-[9px] border-t border-mason-border bg-mason-well-soft text-[11px] text-mason-muted">
        {footerHint ?? (
          <>
            <span className="inline-flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> {messages.commandHintNavigate}
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>↵</Kbd> {messages.commandHintExecute}
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>ESC</Kbd> {messages.commandHintClose}
            </span>
          </>
        )}
      </div>
    </Dialog>
  );
});
