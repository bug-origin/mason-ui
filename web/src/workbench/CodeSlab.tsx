import { forwardRef, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { cn, mergeRefs, useCarvedPointerLightRef, useMasonMessages } from '../core';
import { masonEaseOut, masonSpringCeramic } from '../motion';

export interface CodeSlabProps {
  code: string;
  title?: ReactNode;
  language?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  maxHeight?: number | string;
  headerActions?: ReactNode;
  className?: string;
}

export const CodeSlab = forwardRef<HTMLDivElement, CodeSlabProps>(function CodeSlab(
  {
    code,
    title,
    language,
    showLineNumbers = false,
    copyable = true,
    maxHeight,
    headerActions,
    className,
  },
  ref,
) {
  const messages = useMasonMessages();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const slabLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1600);
    } catch {
      /* ignore clipboard unavailability */
    }
  }

  const lines = code.replace(/\n$/, '').split('\n');

  return (
    <div
      ref={mergeRefs(slabLightRef, ref)}
      data-slot="code-slab"
      className={cn(
        'mason-code-slab relative min-w-0 max-w-full rounded-[14px] mason-obsidian-slab overflow-hidden',
        className,
      )}
    >
      {(title || language || copyable || headerActions) && (
        <div className="mason-code-slab-head flex items-center justify-between gap-2.5 px-3 py-[9px] bg-white/[0.024] border-b border-black/45 [box-shadow:0_1px_0_rgba(255,255,255,0.055)]">
          <div className="mason-code-slab-title inline-flex items-center gap-[7px] min-w-0 font-mason-mono text-[11.5px] font-medium text-[#e8edf6]">
            <FileCode2 size={13} className="text-[#19b88a] shrink-0" aria-hidden="true" />
            <span>{title ?? language ?? 'Snippet'}</span>
            {title && language && (
              <span className="mason-code-slab-lang px-1.5 py-px rounded-[5px] bg-white/[0.07] border border-white/[0.12] text-[#9ba4b8] text-[10px] uppercase">
                {language}
              </span>
            )}
          </div>
          <div className="mason-code-slab-actions inline-flex items-center gap-1.5">
            {headerActions}
            {copyable && (
              <motion.button
                type="button"
                className={cn(
                  'mason-code-slab-copy inline-flex items-center justify-center gap-[5px] h-6 min-w-[58px] px-2 rounded-[7px] font-mason-sans text-[11px] cursor-pointer',
                  copied && 'is-copied',
                )}
                aria-label={copied ? messages.codeCopiedAriaLabel : messages.codeCopyAriaLabel}
                whileTap={{ transform: 'scale(0.94)' }}
                transition={masonSpringCeramic}
                onClick={() => void handleCopy()}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.span
                      key="copied"
                      className="mason-code-slab-copy-inner inline-flex items-center gap-[5px]"
                      initial={{ opacity: 0, transform: 'scale(0.84)' }}
                      animate={{ opacity: 1, transform: 'scale(1)' }}
                      exit={{ opacity: 0, transform: 'scale(0.88)' }}
                      transition={masonSpringCeramic}
                    >
                      <Check size={12} aria-hidden="true" />
                      <span>{messages.codeCopiedText}</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy"
                      className="mason-code-slab-copy-inner inline-flex items-center gap-[5px]"
                      initial={{ opacity: 0, transform: 'scale(0.9)' }}
                      animate={{ opacity: 1, transform: 'scale(1)' }}
                      exit={{ opacity: 0, transform: 'scale(0.9)' }}
                      transition={{ duration: 0.12, ease: masonEaseOut }}
                    >
                      <Copy size={12} aria-hidden="true" />
                      <span>{messages.codeCopyText}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )}
          </div>
        </div>
      )}
      <pre
        className="mason-code-slab-body m-0 px-3.5 py-3 max-w-full overflow-auto bg-[rgba(9,10,14,0.36)] font-mason-mono text-[11.5px] leading-[1.65] text-[#e4eaf5]"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <code>
          {showLineNumbers
            ? lines.map((line, index) => (
                <span key={index} className="mason-code-line flex gap-3.5">
                  <span
                    className="mason-code-lineno w-6 text-end select-none text-[rgba(154,163,181,0.48)] tabular-nums shrink-0"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <span className="mason-code-text whitespace-pre">{line || ' '}</span>
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
});
