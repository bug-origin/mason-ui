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
      className={cn(
        'mason-alert relative flex items-start gap-3 px-[15px] py-3.5 rounded-[14px] mason-extruded text-mason-body overflow-hidden [contain:layout_style]',
        `mason-alert--${tone}`,
        classNames?.root,
        className,
      )}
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
        className={slotClass(
          'mason-alert-icon relative z-[1] inline-grid place-items-center size-[30px] mt-px rounded-[9px] shrink-0',
          classNames,
          'icon',
        )}
        aria-hidden="true"
      >
        {icon ?? <DefaultIcon size={15} strokeWidth={2.1} />}
      </span>
      <div
        data-slot="body"
        className={slotClass('mason-alert-body relative z-[1] flex-1 min-w-0', classNames, 'body')}
      >
        {title && (
          <strong
            data-slot="title"
            className={slotClass(
              'mason-alert-title block text-[13px] font-semibold tracking-[-0.014em] text-mason-ink leading-[1.35]',
              classNames,
              'title',
            )}
          >
            {title}
          </strong>
        )}
        {description && (
          <p
            data-slot="description"
            className={slotClass(
              'mason-alert-desc mt-[3.5px] mb-0 text-[12px] leading-[1.55] text-mason-muted',
              classNames,
              'description',
            )}
          >
            {description}
          </p>
        )}
        {children}
      </div>
      {action && (
        <div
          data-slot="action"
          className={slotClass(
            'mason-alert-action relative z-[1] self-center shrink-0',
            classNames,
            'action',
          )}
        >
          {action}
        </div>
      )}
      {onDismiss && (
        <button
          type="button"
          data-slot="close"
          className={slotClass(
            'mason-alert-close relative z-[1] inline-grid place-items-center size-6 border-0 rounded-mason-xs bg-transparent text-mason-muted cursor-pointer shrink-0',
            classNames,
            'close',
          )}
          aria-label={resolvedDismissLabel}
          onClick={onDismiss}
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </motion.div>
  );
});
