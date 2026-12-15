import { createContext, forwardRef, useContext, type Key, type ReactNode } from 'react';
import {
  Header as AriaHeader,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Separator as AriaSeparator,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuSectionProps as AriaMenuSectionProps,
  type MenuTriggerProps as AriaMenuTriggerProps,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { Kbd } from './Kbd';
import {
  cn,
  MasonOverlayPopover,
  useMasonMessages,
  type MasonOverlayPopoverProps,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';

export type MenuSlot =
  | 'popover'
  | 'content'
  | 'section'
  | 'sectionLabel'
  | 'item'
  | 'separator';

interface MenuCompoundContextValue {
  stone?: MasonStoneFinish;
  classNames?: SlotClassNames<MenuSlot>;
}

const MenuCompoundContext = createContext<MenuCompoundContextValue>({});

export interface MenuRootProps extends AriaMenuTriggerProps {
  stone?: MasonStoneFinish;
  classNames?: SlotClassNames<MenuSlot>;
}

export function MenuRoot({ stone, classNames, children, ...props }: MenuRootProps) {
  return (
    <MenuCompoundContext.Provider value={{ stone, classNames }}>
      <AriaMenuTrigger {...props}>{children}</AriaMenuTrigger>
    </MenuCompoundContext.Provider>
  );
}

export interface MenuPopoverProps extends MasonOverlayPopoverProps {}

export function MenuPopover({
  placement = 'bottom start',
  offset = 8,
  containerPadding = 12,
  stone,
  className,
  motionClassName,
  ...props
}: MenuPopoverProps) {
  const ctx = useContext(MenuCompoundContext);
  return (
    <MasonOverlayPopover
      {...props}
      placement={placement}
      offset={offset}
      containerPadding={containerPadding}
      stone={stone ?? ctx.stone}
      className={cn(
        'mason-menu-popover min-w-[224px] max-w-[min(320px,calc(100vw-24px))] p-[5px] rounded-[14px] overflow-hidden',
        ctx.classNames?.popover,
        className,
      )}
      motionClassName={cn('mason-menu-motion [transform-origin:inherit]', motionClassName)}
    />
  );
}

export interface MenuContentProps<T extends object = object>
  extends Omit<AriaMenuProps<T>, 'className'> {
  className?: string;
}

export function MenuContent<T extends object = object>({
  className,
  ...props
}: MenuContentProps<T>) {
  const { classNames } = useContext(MenuCompoundContext);
  return (
    <AriaMenu
      {...props}
      data-slot="menu"
      className={cn('mason-menu flex flex-col gap-0.5 outline-none', classNames?.content, className)}
    />
  );
}

export interface MenuSectionProps<T extends object = object>
  extends Omit<AriaMenuSectionProps<T>, 'className'> {
  className?: string;
}

export function MenuSection<T extends object = object>({
  className,
  ...props
}: MenuSectionProps<T>) {
  const { classNames } = useContext(MenuCompoundContext);
  return (
    <AriaMenuSection
      {...props}
      data-slot="section"
      className={cn('mason-menu-section flex flex-col gap-0.5', classNames?.section, className)}
    />
  );
}

export function MenuSectionLabel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { classNames } = useContext(MenuCompoundContext);
  return (
    <AriaHeader
      data-slot="section-label"
      className={cn(
        'mason-menu-section-label px-2.5 pt-[5px] pb-[3px] text-[10.5px] font-semibold tracking-[0.04em] uppercase text-mason-muted',
        classNames?.sectionLabel,
        className,
      )}
    >
      {children}
    </AriaHeader>
  );
}

export function MenuSeparator({ className }: { className?: string }) {
  const { classNames } = useContext(MenuCompoundContext);
  return (
    <AriaSeparator
      data-slot="separator"
      className={cn(
        'mason-menu-sep h-px mx-1.5 my-1 bg-[var(--mason-sheet-seam,var(--mason-divider))] [box-shadow:0_1px_0_var(--mason-sheet-seam-etch,transparent)]',
        classNames?.separator,
        className,
      )}
    />
  );
}

export interface MenuItemProps<T extends object = object>
  extends Omit<AriaMenuItemProps<T>, 'className' | 'children'> {
  icon?: ReactNode;
  description?: ReactNode;
  shortcut?: string[];
  tone?: 'default' | 'danger';
  className?: string;
  children?: ReactNode;
}

export function MenuItem<T extends object = object>({
  icon,
  description,
  shortcut,
  tone = 'default',
  className,
  children,
  textValue,
  ...props
}: MenuItemProps<T>) {
  const { classNames } = useContext(MenuCompoundContext);
  const resolvedText =
    textValue ?? (typeof children === 'string' ? children : props.id ? String(props.id) : undefined);

  return (
    <AriaMenuItem
      {...props}
      textValue={resolvedText}
      data-slot="item"
      data-tone={tone}
      className={cn(
        'mason-menu-item flex items-center gap-[9px] px-2.5 py-2 rounded-[8.5px] text-mason-sm font-medium cursor-pointer outline-none select-none',
        tone === 'danger' && 'mason-menu-item--danger',
        classNames?.item,
        className,
      )}
    >
      {icon && (
        <span
          className="mason-menu-item-icon inline-flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="mason-menu-item-copy flex flex-col gap-px min-w-0 flex-1">
        <span className="mason-menu-item-label leading-[1.3]">{children}</span>
        {description && (
          <small className="mason-menu-item-desc text-[11px] font-normal text-mason-muted">
            {description}
          </small>
        )}
      </span>
      {shortcut && shortcut.length > 0 && (
        <span
          className="mason-menu-item-keys inline-flex items-center gap-[3px]"
          aria-hidden="true"
        >
          {shortcut.map((k, idx) => (
            <Kbd key={`${k}-${idx}`}>{k}</Kbd>
          ))}
        </span>
      )}
    </AriaMenuItem>
  );
}

export const Menu = Object.assign(MenuRoot, {
  Root: MenuRoot,
  Popover: MenuPopover,
  Content: MenuContent,
  Section: MenuSection,
  SectionLabel: MenuSectionLabel,
  Item: MenuItem,
  Separator: MenuSeparator,
});

/* ============================================================================
 * High-Level Preset: DropdownMenu (built cleanly atop Compound Menu.*)
 * ========================================================================== */

export interface DropdownMenuOption {
  id: string;
  label: ReactNode;
  description?: string;
  icon?: ReactNode;
  shortcut?: string[];
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onAction?: () => void;
}

export interface DropdownMenuGroup {
  label?: string;
  items: readonly DropdownMenuOption[];
}

export interface DropdownMenuProps {
  /** Trigger element (must be a React Aria pressable element such as Mason `<Button>` or `<IconButton>`). */
  trigger: ReactNode;
  /** Flat items list (use `groups` for sectioned menus). */
  items?: readonly DropdownMenuOption[];
  /** Optional grouped sections separated by engraved stone dividers. */
  groups?: readonly DropdownMenuGroup[];
  ariaLabel?: string;
  placement?: AriaPopoverProps['placement'];
  offset?: number;
  stone?: MasonStoneFinish;
  onAction?: (key: string) => void;
  className?: string;
  classNames?: SlotClassNames<MenuSlot>;
}

export const DropdownMenu = forwardRef<HTMLSpanElement, DropdownMenuProps>(function DropdownMenu(
  {
    trigger,
    items,
    groups,
    ariaLabel,
    placement = 'bottom start',
    offset = 8,
    stone,
    onAction,
    className,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedAriaLabel = ariaLabel ?? messages.dropdownAriaLabel;
  const resolvedGroups: readonly DropdownMenuGroup[] =
    groups ?? (items ? [{ items }] : []);

  const flatMap = new Map<string, DropdownMenuOption>();
  for (const g of resolvedGroups) {
    for (const item of g.items) flatMap.set(item.id, item);
  }

  const handleAction = (key: Key) => {
    const id = String(key);
    flatMap.get(id)?.onAction?.();
    onAction?.(id);
  };

  return (
    <span ref={ref} data-slot="menu-anchor" className="mason-menu-anchor inline-flex">
      <Menu.Root stone={stone} classNames={classNames}>
        {trigger}
        <Menu.Popover placement={placement} offset={offset} className={className}>
          <Menu.Content aria-label={resolvedAriaLabel} onAction={handleAction}>
            {resolvedGroups.map((group, groupIndex) => (
              <Menu.Section key={group.label ?? groupIndex}>
                {groupIndex > 0 && <Menu.Separator />}
                {group.label && <Menu.SectionLabel>{group.label}</Menu.SectionLabel>}
                {group.items.map((item) => (
                  <Menu.Item
                    key={item.id}
                    id={item.id}
                    textValue={typeof item.label === 'string' ? item.label : item.id}
                    isDisabled={item.disabled}
                    icon={item.icon}
                    description={item.description}
                    shortcut={item.shortcut}
                    tone={item.tone}
                  >
                    {item.label}
                  </Menu.Item>
                ))}
              </Menu.Section>
            ))}
          </Menu.Content>
        </Menu.Popover>
      </Menu.Root>
    </span>
  );
});
