import { forwardRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronRight,
  LoaderCircle,
  Terminal,
  XCircle,
} from 'lucide-react';
import { cn, mergeRefs, useCarvedPointerLightRef } from '../core';
import { masonAccordionBody, masonSpringSnappy } from '../motion';

export type MasonTraceStatus = 'running' | 'success' | 'error' | 'idle';

const TRACE_ICON_COLOR: Record<MasonTraceStatus, string> = {
  success: 'text-[#34d399]',
  running: 'text-[#fbbf24]',
  error: 'text-[#f87171]',
  idle: 'text-[#9ba4b8]',
};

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
    className,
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
      className={cn(
        'mason-console-trace relative rounded-[14px] mason-obsidian-slab overflow-hidden',
        `mason-console-trace--${status}`,
        open && 'is-open',
        className,
      )}
    >
      <button
        type="button"
        className="mason-console-trace-head w-full flex items-center justify-between gap-2.5 px-3 py-[9px] border-0 bg-transparent text-[#e8edf6] font-mason-sans text-[12px] text-start cursor-pointer disabled:cursor-default"
        aria-expanded={hasBody ? open : undefined}
        disabled={!hasBody}
        onClick={() => hasBody && setOpen((v) => !v)}
      >
        <span className="mason-console-trace-left inline-flex items-center gap-[7px] min-w-0">
          {hasBody && (
            <motion.span
              className="mason-console-trace-chevron-wrap inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
              initial={false}
              animate={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
              transition={masonSpringSnappy}
            >
              <ChevronRight size={13} className="mason-console-trace-chevron text-[#8f98ab]" />
            </motion.span>
          )}
          <StatusIcon
            size={13}
            className={cn(
              'mason-console-trace-icon shrink-0',
              TRACE_ICON_COLOR[status],
              status === 'running' && 'mason-spin',
            )}
            aria-hidden="true"
          />
          <span className="mason-console-trace-title font-medium truncate">{title}</span>
        </span>
        <span className="mason-console-trace-right inline-flex items-center gap-[7px] min-w-0">
          {meta}
          {duration && (
            <span className="mason-console-trace-duration mason-tabular px-1.5 py-0.5 rounded-[5px] bg-white/[0.07] text-[#9aa3b5] font-mason-mono text-[10.5px]">
              {duration}
            </span>
          )}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {hasBody && open && (
          <motion.div
            key="trace-body"
            className="mason-console-trace-collapse overflow-hidden"
            variants={masonAccordionBody}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="mason-console-trace-body border-t border-white/[0.08] px-3 py-2.5 bg-[rgba(4,6,9,0.55)]">
              {command && (
                <div className="mason-console-trace-cmd flex items-baseline gap-2 font-mason-mono text-[11.5px] text-[#f4f6fa]">
                  <span
                    className="mason-console-trace-prompt text-[#19b88a] font-bold select-none"
                    aria-hidden="true"
                  >
                    $
                  </span>
                  <code>{command}</code>
                </div>
              )}
              {output && (
                <pre className="mason-console-trace-output mt-2 mb-0 pt-2 border-t border-dashed border-white/10 max-h-[220px] overflow-auto font-mason-mono text-[11px] leading-[1.55] text-[#b7c0d1] whitespace-pre-wrap break-words">
                  {output}
                </pre>
              )}
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
