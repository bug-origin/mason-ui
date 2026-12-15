import { createContext, useContext, useMemo, type ReactNode } from 'react';

export type MasonLocale = 'zh-CN' | 'en-US' | (string & {});

export interface MasonMessages {
  alertDismiss: string;
  avatarDefaultAlt: string;
  avatarNamedAlt: (name: string) => string;
  avatarOverflow: (count: number) => string;
  comboBoxEmpty: string;
  dialogClose: string;
  drawerClose: string;
  dropdownAriaLabel: string;
  selectPlaceholder: string;
  holdConfirmed: string;
  listBoxEmpty: string;
  breadcrumbsAriaLabel: string;
  paginationAriaLabel: string;
  paginationPrev: string;
  paginationNext: string;
  numberDecrement: string;
  numberIncrement: string;
  progressDefaultLabel: string;
  progressIndeterminate: string;
  spinnerDefaultLabel: string;
  segmentedAriaLabel: string;
  splitPaneHandleLabel: string;
  tableEmpty: string;
  tagRemove: (label: string) => string;
  tagGroupAriaLabel: string;
  themeSwitchToLight: string;
  themeSwitchToDark: string;
  themeModeAriaLabel: string;
  themeLightTitle: string;
  themeLightHint: string;
  themeDarkTitle: string;
  themeDarkHint: string;
  themeSystemTitle: (scheme: 'light' | 'dark') => string;
  themeSystemHint: string;
  stoneBasaltLabel: string;
  stoneBasaltHint: string;
  stoneLimestoneLabel: string;
  stoneLimestoneHint: string;
  stoneSelectorAriaLabel: string;
  toastClose: string;
  approvalDetailsSummary: string;
  approvalQuestionAriaLabel: string;
  approvalActionAriaLabel: string;
  approvalQuestionOrigin: string;
  approvalActionOrigin: string;
  codeCopiedAriaLabel: string;
  codeCopyAriaLabel: string;
  codeCopiedText: string;
  codeCopyText: string;
  commandPlaceholder: string;
  commandEmpty: string;
  commandAriaLabel: string;
  commandDefaultGroup: string;
  commandHintNavigate: string;
  commandHintExecute: string;
  commandHintClose: string;
  diffTruncatedLabel: string;
  diffFilesTitle: (count: number) => string;
}

export const masonMessagesZhCN: MasonMessages = {
  alertDismiss: '关闭提示',
  avatarDefaultAlt: '头像',
  avatarNamedAlt: (name) => `${name} 的头像`,
  avatarOverflow: (count) => `另有 ${count} 位成员`,
  comboBoxEmpty: '没有匹配项',
  dialogClose: '关闭弹窗',
  drawerClose: '关闭抽屉',
  dropdownAriaLabel: '操作菜单',
  selectPlaceholder: '请选择…',
  holdConfirmed: '已确认',
  listBoxEmpty: '暂无选项',
  breadcrumbsAriaLabel: '路径导航',
  paginationAriaLabel: '分页导航',
  paginationPrev: '上一页',
  paginationNext: '下一页',
  numberDecrement: '减少',
  numberIncrement: '增加',
  progressDefaultLabel: '进度',
  progressIndeterminate: '处理中',
  spinnerDefaultLabel: '加载中',
  segmentedAriaLabel: '模式切换',
  splitPaneHandleLabel: '调整分栏比例',
  tableEmpty: '暂无记录',
  tagRemove: (label) => `移除 ${label}`,
  tagGroupAriaLabel: '标签组',
  themeSwitchToLight: '切换至浅色模式（白瓷黑曜）',
  themeSwitchToDark: '切换至深色模式（黑曜石暗夜）',
  themeModeAriaLabel: '选择颜色模式',
  themeLightTitle: '浅色 · 白瓷黑曜',
  themeLightHint: '明净白瓷与抛光黑曜石控件',
  themeDarkTitle: '深色 · 黑曜石暗夜',
  themeDarkHint: '全抛光黑曜石与瓷白焦点',
  themeSystemTitle: (scheme) => `跟随系统（当前${scheme === 'dark' ? '深色' : '浅色'}）`,
  themeSystemHint: '自动同步操作系统外观',
  stoneBasaltLabel: '精磨黑石',
  stoneBasaltHint: '哑光火山玄武岩 · 釉白按键',
  stoneLimestoneLabel: '精磨白石',
  stoneLimestoneHint: '温润白瓷石灰岩 · 黑曜主键',
  stoneSelectorAriaLabel: '选择石材材质',
  toastClose: '关闭通知',
  approvalDetailsSummary: '查看操作详情',
  approvalQuestionAriaLabel: '执行提问',
  approvalActionAriaLabel: '操作授权',
  approvalQuestionOrigin: '需要回答',
  approvalActionOrigin: '操作授权',
  codeCopiedAriaLabel: '已复制代码',
  codeCopyAriaLabel: '复制代码',
  codeCopiedText: '已复制',
  codeCopyText: '复制',
  commandPlaceholder: '搜索命令、工作区或组件…',
  commandEmpty: '没有找到匹配的命令',
  commandAriaLabel: '全局命令面板',
  commandDefaultGroup: '命令',
  commandHintNavigate: '导航',
  commandHintExecute: '执行',
  commandHintClose: '关闭',
  diffTruncatedLabel: '已截断前 80KB',
  diffFilesTitle: (count) => `变更文件 (${count})`,
};

export const masonMessagesEnUS: MasonMessages = {
  alertDismiss: 'Dismiss alert',
  avatarDefaultAlt: 'Avatar',
  avatarNamedAlt: (name) => `${name}'s avatar`,
  avatarOverflow: (count) => `${count} more members`,
  comboBoxEmpty: 'No matching items',
  dialogClose: 'Close dialog',
  drawerClose: 'Close drawer',
  dropdownAriaLabel: 'Actions menu',
  selectPlaceholder: 'Select…',
  holdConfirmed: 'Confirmed',
  listBoxEmpty: 'No options',
  breadcrumbsAriaLabel: 'Breadcrumb',
  paginationAriaLabel: 'Pagination',
  paginationPrev: 'Previous page',
  paginationNext: 'Next page',
  numberDecrement: 'Decrease',
  numberIncrement: 'Increase',
  progressDefaultLabel: 'Progress',
  progressIndeterminate: 'Processing',
  spinnerDefaultLabel: 'Loading',
  segmentedAriaLabel: 'Switch mode',
  splitPaneHandleLabel: 'Resize split pane',
  tableEmpty: 'No records',
  tagRemove: (label) => `Remove ${label}`,
  tagGroupAriaLabel: 'Tag group',
  themeSwitchToLight: 'Switch to light mode',
  themeSwitchToDark: 'Switch to dark mode',
  themeModeAriaLabel: 'Choose color mode',
  themeLightTitle: 'Light · Limestone',
  themeLightHint: 'Warm ceramic limestone with obsidian controls',
  themeDarkTitle: 'Dark · Basalt',
  themeDarkHint: 'Honed volcanic basalt with alabaster focus',
  themeSystemTitle: (scheme) => `System (currently ${scheme === 'dark' ? 'dark' : 'light'})`,
  themeSystemHint: 'Sync automatically with system appearance',
  stoneBasaltLabel: 'Honed Basalt',
  stoneBasaltHint: 'Matte volcanic basalt · Alabaster CTA',
  stoneLimestoneLabel: 'Honed Limestone',
  stoneLimestoneHint: 'Warm ceramic limestone · Obsidian CTA',
  stoneSelectorAriaLabel: 'Select stone finish',
  toastClose: 'Close notification',
  approvalDetailsSummary: 'View action details',
  approvalQuestionAriaLabel: 'Action question',
  approvalActionAriaLabel: 'Action approval',
  approvalQuestionOrigin: 'Input required',
  approvalActionOrigin: 'Approval required',
  codeCopiedAriaLabel: 'Code copied',
  codeCopyAriaLabel: 'Copy code',
  codeCopiedText: 'Copied',
  codeCopyText: 'Copy',
  commandPlaceholder: 'Search commands, workspaces, or components…',
  commandEmpty: 'No matching commands',
  commandAriaLabel: 'Command palette',
  commandDefaultGroup: 'Commands',
  commandHintNavigate: 'Navigate',
  commandHintExecute: 'Run',
  commandHintClose: 'Close',
  diffTruncatedLabel: 'Truncated to first 80KB',
  diffFilesTitle: (count) => `Changed files (${count})`,
};

export function resolveMasonMessages(
  locale?: MasonLocale,
  overrides?: Partial<MasonMessages>,
): MasonMessages {
  const base = locale?.toLowerCase().startsWith('en') ? masonMessagesEnUS : masonMessagesZhCN;
  if (!overrides) return base;
  return { ...base, ...overrides };
}

interface MasonLocaleContextValue {
  locale: MasonLocale;
  messages: MasonMessages;
}

const MasonLocaleContext = createContext<MasonLocaleContextValue>({
  locale: 'zh-CN',
  messages: masonMessagesZhCN,
});

export interface MasonLocaleProviderProps {
  locale?: MasonLocale;
  messages?: Partial<MasonMessages>;
  children: ReactNode;
}

export function MasonLocaleProvider({
  locale,
  messages,
  children,
}: MasonLocaleProviderProps) {
  const parent = useContext(MasonLocaleContext);
  const value = useMemo<MasonLocaleContextValue>(() => {
    const resolvedLocale = locale ?? parent.locale;
    const base = locale ? resolveMasonMessages(locale) : parent.messages;
    const mergedMessages = messages ? { ...base, ...messages } : base;
    return {
      locale: resolvedLocale,
      messages: mergedMessages,
    };
  }, [locale, messages, parent.locale, parent.messages]);

  return (
    <MasonLocaleContext.Provider value={value}>
      {children}
    </MasonLocaleContext.Provider>
  );
}

export function useMasonLocale(): MasonLocale {
  return useContext(MasonLocaleContext).locale;
}

export function useMasonMessages(): MasonMessages {
  return useContext(MasonLocaleContext).messages;
}
