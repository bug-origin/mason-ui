import { forwardRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronRight,
  LoaderCircle,
  Terminal,
  XCircle,
} from 'lucide-react';
import { mergeRefs, useCarvedPointerLightRef } from '../core';
import { masonAccordionBody, masonSpringSnappy } from '../motion';

export type MasonTraceStatus = 'running' | 'success' | 'error' | 'idle';

export interface ConsoleTraceProps {
  title: ReactNode;
  command?: string;
  output?: string;
  status?: MasonTraceStatus;
  duration?: string;
  meta?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  children?: ReactNode;
}

export const ConsoleTrace = forwardRef<HTMLDivElement, ConsoleTraceProps>(function ConsoleTrace(
  {
    title,
    command,
    output,
    status = 'success',
    duration,
    meta,
    defaultOpen = false,
    className = '',
    children,
  },
  ref,
) {
  const [open, setOpen] = useState(defaultOpen);
  const traceLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  const hasBody = Boolean(command || output || children);

  const StatusIcon =
    status === 'running'
      ? LoaderCircle
      : status === 'success'
        ? CheckCircle2
        : status === 'error'
          ? XCircle
          : Terminal;

  return (
    <div
      ref={mergeRefs(traceLightRef, ref)}
      data-slot="console-trace"
      className={`mason-console-trace mason-console-trace--${status} ${open ? 'is-open' : ''} ${className}`.trim()}
    >
      <button
        type="button"
        className="mason-console-trace-head"
        aria-expanded={hasBody ? open : undefined}
        disabled={!hasBody}
        onClick={() => hasBody && setOpen((v) => !v)}
      >
        <span className="mason-console-trace-left">
          {hasBody && (
            <motion.span
              className="mason-console-trace-chevron-wrap"
              aria-hidden="true"
              initial={false}
              animate={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
              transition={masonSpringSnappy}
            >
              <ChevronRight size={13} className="mason-console-trace-chevron" />
            </motion.span>
          )}
          <StatusIcon
            size={13}
            className={`mason-console-trace-icon ${status === 'running' ? 'mason-spin' : ''}`.trim()}
            aria-hidden="true"
          />
          <span className="mason-console-trace-title">{title}</span>
        </span>
        <span className="mason-console-trace-right">
          {meta}
          {duration && (
            <span className="mason-console-trace-duration mason-tabular">{duration}</span>
          )}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {hasBody && open && (
          <motion.div
            key="trace-body"
            className="mason-console-trace-collapse"
            variants={masonAccordionBody}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="mason-console-trace-body">
              {command && (
                <div className="mason-console-trace-cmd">
                  <span className="mason-console-trace-prompt" aria-hidden="true">
                    $
                  </span>
                  <code>{command}</code>
                </div>
              )}
              {output && <pre className="mason-console-trace-output">{output}</pre>}
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
