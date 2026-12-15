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
import { masonSpringIndicator, masonSpringPill } from '../motion';
import { cn, mergeRefs, useCarvedPointerLight, type SlotClassNames } from '../core';

export type MasonTabsVariant = 'pill' | 'underline';
export type TabsSlot = 'root' | 'list' | 'tab' | 'indicator' | 'label' | 'panel';

interface TabsContextValue {
  variant: MasonTabsVariant;
  indicatorId: string;
  classNames?: SlotClassNames<TabsSlot>;
}

const TabsContext = createContext<TabsContextValue>({
  variant: 'pill',
  indicatorId: 'mason-tab-indicator',
});

export interface TabsProps extends Omit<AriaTabsProps, 'className'> {
  variant?: MasonTabsVariant;
  /** Optional custom Motion `layoutId` for the sliding active indicator. */
  indicatorLayoutId?: string;
  className?: string;
  classNames?: SlotClassNames<TabsSlot>;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { variant = 'pill', indicatorLayoutId, className, classNames, children, ...props },
  ref,
) {
  const autoId = useId();
  const indicatorId = indicatorLayoutId ?? `mason-tab-ind-${autoId}`;

  return (
    <TabsContext.Provider value={{ variant, indicatorId, classNames }}>
      <AriaTabs
        {...props}
        ref={ref}
        data-slot="tabs"
        data-variant={variant}
        className={cn('mason-tabs', `mason-tabs--${variant}`, classNames?.root, className)}
      >
        {children}
      </AriaTabs>
    </TabsContext.Provider>
  );
});

export interface TabListProps<T extends object> extends Omit<AriaTabListProps<T>, 'className'> {
  className?: string;
}

function TabListInner<T extends object>(
  { className, ...props }: TabListProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const { variant, classNames } = useContext(TabsContext);
  const listLightRef = useCarvedPointerLight<HTMLDivElement>({
    disabled: variant !== 'pill',
    trackFocus: false,
    restEdge: 'bottom',
  });
  return (
    <AriaTabList
      {...props}
      ref={mergeRefs(listLightRef, ref)}
      data-slot="list"
      data-mason-depth={variant === 'pill' ? 'carved' : 'flush'}
      className={cn('mason-tab-list', classNames?.list, className)}
    />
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
  const { variant, indicatorId, classNames } = useContext(TabsContext);
  return (
    <AriaTab
      {...props}
      ref={ref}
      data-slot="tab"
      className={cn('mason-tab', classNames?.tab, className)}
    >
      {({ isSelected }) => (
        <>
          {isSelected && (
            <motion.span
              layoutId={indicatorId}
              data-slot="indicator"
              className={cn(
                variant === 'pill'
                  ? 'mason-tab-pill-indicator'
                  : 'mason-tab-underline-indicator',
                classNames?.indicator,
              )}
              transition={variant === 'pill' ? masonSpringPill : masonSpringIndicator}
              aria-hidden="true"
            />
          )}
          <span data-slot="label" className={cn('mason-tab-label', classNames?.label)}>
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
      className={cn('mason-tab-panel', classNames?.panel, className)}
    />
  );
});
