import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  type TabListProps as AriaTabListProps,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  type TabsProps as AriaTabsProps,
} from 'react-aria-components';
import { motion } from 'motion/react';
import { masonSpringIndicator, masonSpringPill, useReducedMotionPreference } from '../motion';
import { cn, mergeRefs, useCarvedPointerLight, type SlotClassNames } from '../core';

export type MasonTabsVariant = 'pill' | 'underline';
export type MasonTabsSize = 'sm' | 'md';
export type TabsSlot = 'root' | 'bar' | 'list' | 'tab' | 'indicator' | 'label' | 'endContent' | 'panel';

interface TabsContextValue {
  variant: MasonTabsVariant;
  size: MasonTabsSize;
  indicatorId: string;
  classNames?: SlotClassNames<TabsSlot>;
}

const TabsContext = createContext<TabsContextValue>({
  variant: 'pill',
  size: 'md',
  indicatorId: 'mason-tab-indicator',
});

export interface TabsProps extends Omit<AriaTabsProps, 'className'> {
  variant?: MasonTabsVariant;
  /** Compact `'sm'` (30px) bar height for worksheet / panel strips, or standard `'md'` (38px). */
  size?: MasonTabsSize;
  /** Optional custom Motion `layoutId` for the sliding active indicator. */
  indicatorLayoutId?: string;
  className?: string;
  classNames?: SlotClassNames<TabsSlot>;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { variant = 'pill', size = 'md', indicatorLayoutId, className, classNames, children, ...props },
  ref,
) {
  const autoId = useId();
  const indicatorId = indicatorLayoutId ?? `mason-tab-ind-${autoId}`;

  return (
    <TabsContext.Provider value={{ variant, size, indicatorId, classNames }}>
      <AriaTabs
        {...props}
        ref={ref}
        data-slot="tabs"
        data-variant={variant}
        data-size={size}
        className={cn(
          'mason-tabs flex flex-col gap-3',
          `mason-tabs--${variant}`,
          `mason-tabs--${size}`,
          classNames?.root,
          className,
        )}
      >
        {children}
      </AriaTabs>
    </TabsContext.Provider>
  );
});

export interface TabListProps<T extends object> extends Omit<AriaTabListProps<T>, 'className'> {
  /** Optional trailing slot pinned beside the tab strip (e.g. a `+ New Sheet` button). */
  endContent?: ReactNode;
  /** Enables horizontal smooth scrolling when tabs exceed available width. */
  scrollable?: boolean;
  className?: string;
}

function TabListInner<T extends object>(
  { endContent, scrollable = false, className, ...props }: TabListProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const { variant, size, classNames } = useContext(TabsContext);
  const listLightRef = useCarvedPointerLight<HTMLDivElement>({
    disabled: variant !== 'pill',
    trackFocus: false,
    restEdge: 'bottom',
  });

  const hasBar = scrollable || endContent !== undefined;

  const listEl = (
    <AriaTabList
      {...props}
      ref={mergeRefs(listLightRef, ref)}
      data-slot="list"
      data-size={size}
      data-mason-depth={variant === 'pill' ? 'carved' : 'flush'}
      className={cn(
        'mason-tab-list',
        variant === 'pill'
          ? size === 'sm'
            ? 'mason-tab-list--sm inline-flex items-center gap-0.5 h-[30px] p-0.5 rounded-mason-sm mason-carved w-fit'
            : 'mason-tab-list--md inline-flex items-center gap-[3px] h-mason-control p-[3px] rounded-mason-md mason-carved w-fit'
          : size === 'sm'
            ? cn(
                'mason-tab-list--sm flex items-center gap-0.5',
                !hasBar && 'border-b border-mason-border',
              )
            : cn(
                'mason-tab-list--md flex items-center gap-1',
                !hasBar && 'border-b border-mason-border',
              ),
        scrollable && variant === 'underline' && 'w-max min-w-full',
        classNames?.list,
        className,
      )}
    />
  );

  if (!hasBar) {
    return listEl;
  }

  return (
    <div
      data-slot="tab-bar"
      data-size={size}
      data-scrollable={scrollable ? '' : undefined}
      className={cn(
        'mason-tab-bar flex items-center gap-1.5 min-w-0 max-w-full',
        variant === 'underline' && 'border-b border-mason-border',
        classNames?.bar,
      )}
    >
      <div
        data-slot="tab-scroll"
        className={cn(
          'mason-tab-scroll min-w-0',
          scrollable
            ? 'flex-1 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            : 'flex-initial',
        )}
      >
        {listEl}
      </div>
      {endContent !== undefined && endContent !== null && (
        <div
          data-slot="end-content"
          className={cn('mason-tab-end shrink-0 inline-flex items-center gap-1', classNames?.endContent)}
        >
          {endContent}
        </div>
      )}
    </div>
  );
}

export const TabList = forwardRef(TabListInner) as <T extends object = object>(
  props: TabListProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement;

export interface TabProps extends Omit<AriaTabProps, 'className' | 'children'> {
  className?: string;
  children?: ReactNode;
}

export const Tab = forwardRef<HTMLDivElement, TabProps>(function Tab(
  { className, children, ...props },
  ref,
) {
  const { variant, size, indicatorId, classNames } = useContext(TabsContext);
  const reducedMotion = useReducedMotionPreference();

  return (
    <AriaTab
      {...props}
      ref={ref}
      data-slot="tab"
      data-size={size}
      className={cn(
        'mason-tab relative inline-flex shrink-0 items-center justify-center whitespace-nowrap cursor-pointer outline-none',
        variant === 'pill'
          ? size === 'sm'
            ? 'h-full px-2.5 rounded-[calc(var(--mason-radius-sm)-2px)] text-[11.5px]'
            : 'h-full px-3 rounded-[calc(var(--mason-radius-md)-3px)] text-mason-sm'
          : size === 'sm'
            ? 'px-2.5 py-1.5 text-[11.5px] -mb-px'
            : 'px-3 py-2 text-[12.5px] -mb-px',
        classNames?.tab,
        className,
      )}
    >
      {({ isSelected }) => (
        <>
          {isSelected && (
            <motion.span
              layoutId={reducedMotion ? undefined : indicatorId}
              data-slot="indicator"
              className={cn(
                variant === 'pill'
                  ? 'mason-tab-pill-indicator absolute inset-0 rounded-[inherit] mason-extruded-pill z-0'
                  : 'mason-tab-underline-indicator absolute left-1.5 right-1.5 bottom-0 h-0.5 rounded-[2px] bg-[var(--mason-selection-border)] z-0',
                classNames?.indicator,
              )}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : variant === 'pill'
                    ? masonSpringPill
                    : masonSpringIndicator
              }
              aria-hidden="true"
            />
          )}
          <span
            data-slot="label"
            className={cn(
              'mason-tab-label relative z-[1] inline-flex items-center gap-1.5',
              classNames?.label,
            )}
          >
            {children}
          </span>
        </>
      )}
    </AriaTab>
  );
});

export interface TabPanelProps extends Omit<AriaTabPanelProps, 'className'> {
  className?: string;
}

export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel(
  { className, ...props },
  ref,
) {
  const { classNames } = useContext(TabsContext);
  return (
    <AriaTabPanel
      {...props}
      ref={ref}
      data-slot="panel"
      className={cn('mason-tab-panel outline-none', classNames?.panel, className)}
    />
  );
});
