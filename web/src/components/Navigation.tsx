import { forwardRef, useId, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { masonSpringPill } from '../motion';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type SlotClassNames,
} from '../core';

export type BreadcrumbsSlot = 'root' | 'list' | 'item' | 'link' | 'current';

export interface BreadcrumbEntry {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbsProps {
  items: readonly BreadcrumbEntry[];
  ariaLabel?: string;
  className?: string;
  classNames?: SlotClassNames<BreadcrumbsSlot>;
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, ariaLabel, className, classNames },
  ref,
) {
  const messages = useMasonMessages();
  return (
    <nav
      ref={ref}
      aria-label={ariaLabel ?? messages.breadcrumbsAriaLabel}
      data-slot="breadcrumbs"
      className={cn('mason-breadcrumbs', classNames?.root, className)}
    >
      <ol
        data-slot="list"
        className={slotClass(
          'mason-breadcrumbs-list flex flex-wrap items-center gap-1 list-none m-0 p-0 text-[12.5px]',
          classNames,
          'list',
        )}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={item.id}
              data-slot="item"
              className={slotClass(
                'mason-breadcrumbs-item inline-flex items-center gap-1',
                classNames,
                'item',
              )}
            >
              {idx > 0 && (
                <ChevronRight
                  size={13}
                  className="mason-breadcrumbs-sep text-mason-muted opacity-65"
                  aria-hidden="true"
                />
              )}
              {isLast ? (
                <span
                  data-slot="current"
                  className={slotClass(
                    'mason-breadcrumbs-current inline-flex items-center gap-[5px] px-[7px] py-[3px] rounded-mason-xs bg-mason-well border border-mason-border text-mason-ink font-semibold',
                    classNames,
                    'current',
                  )}
                  aria-current="page"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  data-slot="link"
                  className={slotClass(
                    'mason-breadcrumbs-link inline-flex items-center gap-[5px] px-1.5 py-[3px] border-0 rounded-mason-xs bg-transparent [font:inherit] no-underline cursor-pointer',
                    classNames,
                    'link',
                  )}
                  onClick={(e) => {
                    if (item.onClick) {
                      e.preventDefault();
                      item.onClick();
                    }
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              ) : (
                <button
                  type="button"
                  data-slot="link"
                  className={slotClass(
                    'mason-breadcrumbs-link inline-flex items-center gap-[5px] px-1.5 py-[3px] border-0 rounded-mason-xs bg-transparent [font:inherit] no-underline cursor-pointer',
                    classNames,
                    'link',
                  )}
                  onClick={item.onClick}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

export type PaginationSlot = 'root' | 'button' | 'activePill';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  size?: 'sm' | 'md';
  layoutId?: string;
  ariaLabel?: string;
  className?: string;
  classNames?: SlotClassNames<PaginationSlot>;
}

function buildPageRange(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) pages.push(p);
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, totalPages, onChange, size = 'sm', layoutId, ariaLabel, className, classNames },
  ref,
) {
  const messages = useMasonMessages();
  const autoId = useId();
  const pillId = layoutId ?? `mason-page-${autoId}`;
  const pages = buildPageRange(page, Math.max(1, totalPages));
  const trackLightRef = useCarvedPointerLight<HTMLElement>({
    trackFocus: false,
    restEdge: 'bottom',
  });

  const btnSizeClass =
    size === 'md'
      ? 'min-w-[30px] rounded-[calc(var(--mason-radius-md)-3px)] text-[12px]'
      : 'min-w-[26px] rounded-mason-xs text-[11.5px]';

  return (
    <nav
      ref={mergeRefs(trackLightRef, ref)}
      aria-label={ariaLabel ?? messages.paginationAriaLabel}
      data-slot="pagination"
      data-mason-depth="carved"
      className={cn(
        'mason-pagination inline-flex items-center gap-[3px] mason-carved',
        size === 'md'
          ? 'mason-pagination--md h-mason-md p-[3px] rounded-mason-md'
          : 'mason-pagination--sm h-mason-sm p-0.5 rounded-mason-sm',
        classNames?.root,
        className,
      )}
    >
      <button
        type="button"
        data-slot="button"
        className={cn(
          'mason-page-btn mason-page-nav relative inline-grid place-items-center h-full px-[7px] border-0 bg-transparent font-mason-mono font-medium cursor-pointer select-none',
          btnSizeClass,
          classNames?.button,
        )}
        aria-label={messages.paginationPrev}
        disabled={page <= 1}
        onClick={() => onChange(Math.max(1, page - 1))}
      >
        <ChevronLeft size={14} aria-hidden="true" />
      </button>

      {pages.map((entry, idx) =>
        entry === 'ellipsis' ? (
          <span
            key={`e-${idx}`}
            className="mason-page-ellipsis px-1 text-[12px] text-mason-muted"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            data-slot="button"
            data-active={entry === page ? '' : undefined}
            className={cn(
              'mason-page-btn mason-tabular relative inline-grid place-items-center h-full px-[7px] border-0 bg-transparent font-mason-mono cursor-pointer select-none',
              btnSizeClass,
              entry === page ? 'is-active font-semibold' : 'font-medium',
              classNames?.button,
            )}
            aria-current={entry === page ? 'page' : undefined}
            onClick={() => onChange(entry)}
          >
            {entry === page && (
              <motion.span
                layoutId={pillId}
                data-slot="active-pill"
                className={slotClass(
                  'mason-page-active-pill absolute inset-0 rounded-[inherit] mason-extruded-pill z-0',
                  classNames,
                  'activePill',
                )}
                transition={masonSpringPill}
                aria-hidden="true"
              />
            )}
            <span className="mason-page-label relative z-[1]">{entry}</span>
          </button>
        ),
      )}

      <button
        type="button"
        data-slot="button"
        className={cn(
          'mason-page-btn mason-page-nav relative inline-grid place-items-center h-full px-[7px] border-0 bg-transparent font-mason-mono font-medium cursor-pointer select-none',
          btnSizeClass,
          classNames?.button,
        )}
        aria-label={messages.paginationNext}
        disabled={page >= totalPages}
        onClick={() => onChange(Math.min(totalPages, page + 1))}
      >
        <ChevronRight size={14} aria-hidden="true" />
      </button>
    </nav>
  );
});
