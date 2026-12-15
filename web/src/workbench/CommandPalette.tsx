import { forwardRef, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { useMasonMessages } from '../core';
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
      dialogClassName="mason-command-dialog"
      bodyClassName="mason-command-body"
    >
      <div className="mason-command-search">
        <Search size={15} className="mason-command-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedPlaceholder}
          className="mason-command-input"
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

      <div className="mason-command-list" role="listbox" aria-label={resolvedAriaLabel}>
        {grouped.length === 0 ? (
          <div className="mason-command-empty">{resolvedEmpty}</div>
        ) : (
          grouped.map(([groupName, entries]) => (
            <div key={groupName} className="mason-command-group">
              <div className="mason-command-group-label">{groupName}</div>
              {entries.map(({ item, flatIndex }) => {
                const isActive = flatIndex === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    disabled={item.disabled}
                    className={`mason-command-item ${isActive ? 'is-active' : ''}`.trim()}
                    onMouseEnter={() => setActiveIndex(flatIndex)}
                    onClick={() => selectItem(item)}
                  >
                    {item.icon && (
                      <span className="mason-command-item-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                    )}
                    <span className="mason-command-item-text">
                      <strong>{item.label}</strong>
                      {item.description && <small>{item.description}</small>}
                    </span>
                    {item.shortcut && (
                      <span className="mason-command-item-keys">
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

      <div className="mason-command-footer">
        {footerHint ?? (
          <>
            <span>
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> {messages.commandHintNavigate}
            </span>
            <span>
              <Kbd>↵</Kbd> {messages.commandHintExecute}
            </span>
            <span>
              <Kbd>ESC</Kbd> {messages.commandHintClose}
            </span>
          </>
        )}
      </div>
    </Dialog>
  );
});
