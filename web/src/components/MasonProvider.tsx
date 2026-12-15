import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import {
  MasonLocaleProvider,
  type MasonLocale,
  type MasonMessages,
} from '../core/i18n';
import { masonSpringStone } from '../motion';
import {
  MasonToaster,
  MasonToastStoreProvider,
  defaultToastStore,
  type MasonToasterProps,
  type MasonToastStore,
} from './Toast';

export interface MasonProviderProps {
  children: ReactNode;
  reducedMotion?: 'user' | 'always' | 'never';
  toaster?: boolean | MasonToasterProps;
  /** Optional isolated toast store (recommended for SSR / multi-root apps). */
  toastStore?: MasonToastStore;
  /** Locale preset (`'zh-CN'` default or `'en-US'`). */
  locale?: MasonLocale;
  /** Optional partial message overrides for any built-in label/aria-label. */
  messages?: Partial<MasonMessages>;
}

export function MasonProvider({
  children,
  reducedMotion = 'user',
  toaster = true,
  toastStore = defaultToastStore,
  locale,
  messages,
}: MasonProviderProps) {
  const toasterProps: MasonToasterProps =
    typeof toaster === 'object' ? toaster : {};

  return (
    <MasonLocaleProvider locale={locale} messages={messages}>
      <MasonToastStoreProvider store={toastStore}>
        <MotionConfig reducedMotion={reducedMotion} transition={masonSpringStone}>
          {children}
          {toaster && <MasonToaster store={toastStore} {...toasterProps} />}
        </MotionConfig>
      </MasonToastStoreProvider>
    </MasonLocaleProvider>
  );
}
