import { forwardRef, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { masonCardArrive } from '../motion';
import {
  cn,
  mergeRefs,
  slotClass,
  useCarvedPointerLight,
  useMasonMessages,
  type SlotClassNames,
} from '../core';

export type MasonAlertTone = 'neutral' | 'emerald' | 'amber' | 'rose' | 'blue';
export type AlertSlot = 'root' | 'bar' | 'icon' | 'body' | 'title' | 'description' | 'action' | 'close';

export interface AlertProps {
  tone?: MasonAlertTone;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
  classNames?: SlotClassNames<AlertSlot>;
  children?: ReactNode;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'neutral',
    title,
    description,
    icon,
    action,
    onDismiss,
    dismissLabel,
    className,
    classNames,
    children,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedDismissLabel = dismissLabel ?? messages.alertDismiss;
  const DefaultIcon =
    tone === 'emerald'
      ? CheckCircle2
      : tone === 'amber'
        ? AlertTriangle
        : tone === 'rose'
          ? XCircle
          : Info;

  const plaqueLightRef = useCarvedPointerLight<HTMLDivElement>({ trackFocus: false });

  return (
    <motion.div
      ref={mergeRefs(plaqueLightRef, ref)}
      role={tone === 'rose' ? 'alert' : 'status'}
      data-slot="alert"
      data-tone={tone}
      data-mason-depth="raised"
      className={cn('mason-alert', `mason-alert--${tone}`, classNames?.root, className)}
      variants={masonCardArrive}
      initial={false}
      animate="animate"
      exit="exit"
    >
      <span
        data-slot="bar"
        className={slotClass('mason-alert-bar', classNames, 'bar')}
        aria-hidden="true"
      />
      <span
        data-slot="icon"
        data-mason-depth="carved"
        className={slotClass('mason-alert-icon', classNames, 'icon')}
        aria-hidden="true"
      >
        {icon ?? <DefaultIcon size={15} strokeWidth={2.1} />}
      </span>
      <div data-slot="body" className={slotClass('mason-alert-body', classNames, 'body')}>
        {title && (
          <strong data-slot="title" className={slotClass('mason-alert-title', classNames, 'title')}>
            {title}
          </strong>
        )}
        {description && (
          <p
            data-slot="description"
            className={slotClass('mason-alert-desc', classNames, 'description')}
          >
            {description}
          </p>
        )}
        {children}
      </div>
      {action && (
        <div data-slot="action" className={slotClass('mason-alert-action', classNames, 'action')}>
          {action}
        </div>
      )}
      {onDismiss && (
        <button
          type="button"
          data-slot="close"
          className={slotClass('mason-alert-close', classNames, 'close')}
          aria-label={resolvedDismissLabel}
          onClick={onDismiss}
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </motion.div>
  );
});
