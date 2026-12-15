import { forwardRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, MessageCircleQuestion, ShieldCheck } from 'lucide-react';
import { cn, mergeRefs, useCarvedPointerLightRef, useMasonMessages } from '../core';
import { masonAccordionBody, masonCardArrive, masonSpringSnappy } from '../motion';

export interface ApprovalCardProps {
  kind?: 'approval' | 'question';
  originLabel?: ReactNode;
  title: ReactNode;
  reason?: ReactNode;
  metaLines?: readonly ReactNode[];
  command?: string;
  details?: ReactNode;
  detailsSummary?: ReactNode;
  actions?: ReactNode;
  statusText?: ReactNode;
  errorText?: ReactNode;
  ariaLabel?: string;
  className?: string;
  children?: ReactNode;
}

export const ApprovalCard = forwardRef<HTMLElement, ApprovalCardProps>(function ApprovalCard(
  {
    kind = 'approval',
    originLabel,
    title,
    reason,
    metaLines = [],
    command,
    details,
    detailsSummary,
    actions,
    statusText,
    errorText,
    ariaLabel,
    className,
    children,
  },
  ref,
) {
  const messages = useMasonMessages();
  const isQuestion = kind === 'question';
  const [detailsOpen, setDetailsOpen] = useState(false);
  const approvalLightRef = useCarvedPointerLightRef<HTMLElement>({
    trackFocus: false,
    restEdge: 'top',
  });

  return (
    <motion.section
      ref={mergeRefs(approvalLightRef, ref)}
      data-slot="approval-card"
      className={cn(
        'mason-approval flex flex-col gap-2 px-4 py-3.5 rounded-[14px]',
        className,
      )}
      aria-label={
        ariaLabel ??
        (isQuestion ? messages.approvalQuestionAriaLabel : messages.approvalActionAriaLabel)
      }
      variants={masonCardArrive}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="mason-approval-origin inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-mason-amber">
        {isQuestion ? (
          <MessageCircleQuestion size={15} aria-hidden="true" />
        ) : (
          <ShieldCheck size={15} aria-hidden="true" />
        )}
        <span>
          {originLabel ??
            (isQuestion ? messages.approvalQuestionOrigin : messages.approvalActionOrigin)}
        </span>
      </div>

      <strong className="mason-approval-title text-[13.5px] font-semibold text-[var(--mason-amber-title)] leading-[1.4]">
        {title}
      </strong>
      {reason && (
        <p className="mason-approval-reason m-0 text-[12.5px] text-mason-body leading-normal">
          {reason}
        </p>
      )}

      {metaLines.map((line, index) => (
        <p
          className="mason-approval-meta m-0 font-mason-mono text-[11px] text-mason-muted break-all"
          key={index}
        >
          {line}
        </p>
      ))}

      {command && (
        <pre className="mason-approval-command [color-scheme:dark] my-0.5 px-3 py-2.5 rounded-mason-sm bg-[var(--mason-slab-bg)] border border-[var(--mason-slab-border)] [box-shadow:var(--mason-slab-shadow)] text-mason-slab-ink font-mason-mono text-[11.5px] leading-normal overflow-x-auto">
          {command}
        </pre>
      )}

      {details && (
        <div className="mason-approval-details text-[12px] text-mason-muted">
          <button
            type="button"
            className="mason-approval-details-toggle inline-flex items-center gap-[5px] p-0 border-0 bg-transparent text-mason-body font-mason-sans text-[12px] font-medium cursor-pointer"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((v) => !v)}
          >
            <motion.span
              className="mason-approval-details-chevron inline-flex items-center justify-center text-mason-muted"
              aria-hidden="true"
              initial={false}
              animate={{ transform: detailsOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}
              transition={masonSpringSnappy}
            >
              <ChevronRight size={13} />
            </motion.span>
            <span>{detailsSummary ?? messages.approvalDetailsSummary}</span>
          </button>
          <AnimatePresence initial={false}>
            {detailsOpen && (
              <motion.div
                key="details"
                className="mason-approval-details-collapse overflow-hidden"
                variants={masonAccordionBody}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <div className="mason-approval-details-body mt-1.5">{details}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {children}

      {actions && (
        <div className="mason-approval-actions flex flex-wrap items-center gap-2 mt-1">{actions}</div>
      )}

      {errorText && (
        <p className="mason-approval-error m-0 text-[12px] text-mason-rose" role="alert">
          {errorText}
        </p>
      )}

      {statusText && (
        <p className="mason-approval-status m-0 text-[12px] font-medium text-mason-emerald" role="status">
          {statusText}
        </p>
      )}
    </motion.section>
  );
});
