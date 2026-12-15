import { forwardRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, MessageCircleQuestion, ShieldCheck } from 'lucide-react';
import { mergeRefs, useCarvedPointerLightRef, useMasonMessages } from '../core';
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
    className = '',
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
      className={`mason-approval ${className}`.trim()}
      aria-label={
        ariaLabel ??
        (isQuestion ? messages.approvalQuestionAriaLabel : messages.approvalActionAriaLabel)
      }
      variants={masonCardArrive}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="mason-approval-origin">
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

      <strong className="mason-approval-title">{title}</strong>
      {reason && <p className="mason-approval-reason">{reason}</p>}

      {metaLines.map((line, index) => (
        <p className="mason-approval-meta" key={index}>
          {line}
        </p>
      ))}

      {command && <pre className="mason-approval-command">{command}</pre>}

      {details && (
        <div className="mason-approval-details">
          <button
            type="button"
            className="mason-approval-details-toggle"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((v) => !v)}
          >
            <motion.span
              className="mason-approval-details-chevron"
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
                className="mason-approval-details-collapse"
                variants={masonAccordionBody}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <div className="mason-approval-details-body">{details}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {children}

      {actions && <div className="mason-approval-actions">{actions}</div>}

      {errorText && (
        <p className="mason-approval-error" role="alert">
          {errorText}
        </p>
      )}

      {statusText && (
        <p className="mason-approval-status" role="status">
          {statusText}
        </p>
      )}
    </motion.section>
  );
});
