import { createContext, forwardRef, useContext, useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { masonAccordionBody, masonSpringSnappy } from '../motion';
import { cn, mergeRefs, useCarvedPointerLightRef, type SlotClassNames } from '../core';

export type AccordionSlot =
  | 'root'
  | 'item'
  | 'trigger'
  | 'title'
  | 'subtitle'
  | 'indicator'
  | 'collapse'
  | 'body';

interface AccordionRootContextValue {
  baseId: string;
  openIds: readonly string[];
  toggle: (id: string) => void;
  classNames?: SlotClassNames<AccordionSlot>;
}

const AccordionRootContext = createContext<AccordionRootContextValue | null>(null);

interface AccordionItemContextValue {
  id: string;
  isOpen: boolean;
  disabled: boolean;
  headerId: string;
  panelId: string;
}

const AccordionItemContext = createContext<AccordionItemContextValue | null>(null);

export interface AccordionItemProps {
  id: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function AccordionItem({
  id,
  disabled = false,
  className,
  children,
}: AccordionItemProps) {
  const root = useContext(AccordionRootContext);
  const isOpen = root ? root.openIds.includes(id) : false;
  const headerId = `${root?.baseId ?? 'acc'}-head-${id}`;
  const panelId = `${root?.baseId ?? 'acc'}-panel-${id}`;

  return (
    <AccordionItemContext.Provider value={{ id, isOpen, disabled, headerId, panelId }}>
      <div
        data-slot="item"
        data-open={isOpen ? '' : undefined}
        data-disabled={disabled ? '' : undefined}
        className={cn(
          'mason-accordion-item',
          isOpen && 'is-open',
          disabled && 'is-disabled',
          root?.classNames?.item,
          className,
        )}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps {
  icon?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function AccordionTrigger({
  icon,
  subtitle,
  badge,
  className,
  children,
}: AccordionTriggerProps) {
  const root = useContext(AccordionRootContext);
  const item = useContext(AccordionItemContext);
  const isOpen = item?.isOpen ?? false;
  const disabled = item?.disabled ?? false;

  return (
    <button
      id={item?.headerId}
      type="button"
      data-slot="trigger"
      className={cn(
        'mason-accordion-trigger w-full flex items-center justify-between gap-3 px-4 py-[13px] border-0 bg-transparent text-mason-ink font-mason-sans text-start cursor-pointer',
        root?.classNames?.trigger,
        className,
      )}
      aria-expanded={isOpen}
      aria-controls={item?.panelId}
      disabled={disabled}
      onClick={() => {
        if (!disabled && item && root) root.toggle(item.id);
      }}
    >
      <span className="mason-accordion-lead inline-flex items-center gap-2.5 min-w-0">
        {icon && (
          <span
            className="mason-accordion-icon inline-grid place-items-center size-7 rounded-mason-sm mason-carved shrink-0"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <span className="mason-accordion-copy flex flex-col gap-0.5 min-w-0">
          <strong
            data-slot="title"
            className={cn(
              'mason-accordion-title text-mason-md font-semibold text-mason-ink',
              root?.classNames?.title,
            )}
          >
            {children}
          </strong>
          {subtitle && (
            <small
              data-slot="subtitle"
              className={cn(
                'mason-accordion-sub text-[11.5px] text-mason-muted',
                root?.classNames?.subtitle,
              )}
            >
              {subtitle}
            </small>
          )}
        </span>
      </span>
      <span className="mason-accordion-trail inline-flex items-center gap-2 shrink-0">
        {badge}
        <motion.span
          data-slot="indicator"
          className={cn(
            'mason-accordion-chevron inline-flex text-mason-muted',
            root?.classNames?.indicator,
          )}
          aria-hidden="true"
          initial={false}
          animate={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          transition={masonSpringSnappy}
        >
          <ChevronDown size={15} />
        </motion.span>
      </span>
    </button>
  );
}

export interface AccordionContentProps {
  className?: string;
  children: ReactNode;
}

export function AccordionContent({ className, children }: AccordionContentProps) {
  const root = useContext(AccordionRootContext);
  const item = useContext(AccordionItemContext);
  const isOpen = item?.isOpen ?? false;

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          key="panel"
          id={item?.panelId}
          role="region"
          aria-labelledby={item?.headerId}
          data-slot="collapse"
          className={cn('mason-accordion-collapse overflow-hidden', root?.classNames?.collapse)}
          variants={masonAccordionBody}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div
            data-slot="body"
            className={cn(
              'mason-accordion-body px-4 pb-[15px] text-[12.5px] leading-[1.65] text-mason-body',
              root?.classNames?.body,
              className,
            )}
          >
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface AccordionEntry {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  /** Data-driven preset items; omit when composing `<Accordion.Item>` children directly. */
  items?: readonly AccordionEntry[];
  /** `'single'` closes siblings when opening a new panel; `'multiple'` allows multiple open simultaneously. */
  type?: 'single' | 'multiple';
  defaultExpandedIds?: readonly string[];
  variant?: 'plate' | 'carved';
  className?: string;
  classNames?: SlotClassNames<AccordionSlot>;
  children?: ReactNode;
}

const AccordionBase = forwardRef<HTMLDivElement, AccordionProps>(function AccordionBase(
  {
    items,
    type = 'single',
    defaultExpandedIds = [],
    variant = 'plate',
    className,
    classNames,
    children,
  },
  ref,
) {
  const baseId = useId();
  const [openIds, setOpenIds] = useState<string[]>(() => [...defaultExpandedIds]);
  const accordionLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });

  function toggle(id: string) {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (type === 'single') {
        return isOpen ? [] : [id];
      }
      return isOpen ? prev.filter((entry) => entry !== id) : [...prev, id];
    });
  }

  return (
    <AccordionRootContext.Provider value={{ baseId, openIds, toggle, classNames }}>
      <div
        ref={mergeRefs(accordionLightRef, ref)}
        data-slot="accordion"
        data-variant={variant}
        data-mason-depth={variant === 'carved' ? 'carved' : 'raised'}
        className={cn(
          'mason-accordion flex flex-col rounded-mason-lg mason-depth-morph overflow-hidden [contain:layout_style]',
          variant === 'carved'
            ? 'mason-accordion--carved mason-is-carved'
            : 'mason-accordion--plate',
          classNames?.root,
          className,
        )}
      >
        {children ??
          items?.map((item) => (
            <AccordionItem key={item.id} id={item.id} disabled={item.disabled}>
              <AccordionTrigger icon={item.icon} subtitle={item.subtitle} badge={item.badge}>
                {item.title}
              </AccordionTrigger>
              <AccordionContent>{item.content}</AccordionContent>
            </AccordionItem>
          ))}
      </div>
    </AccordionRootContext.Provider>
  );
});

export const AccordionRoot = AccordionBase;

export const Accordion = Object.assign(AccordionBase, {
  Root: AccordionBase,
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
});
