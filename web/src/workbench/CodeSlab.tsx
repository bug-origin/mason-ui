import { forwardRef, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { mergeRefs, useCarvedPointerLightRef, useMasonMessages } from '../core';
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
    className = '',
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
      className={`mason-code-slab ${className}`.trim()}
    >
      {(title || language || copyable || headerActions) && (
        <div className="mason-code-slab-head">
          <div className="mason-code-slab-title">
            <FileCode2 size={13} aria-hidden="true" />
            <span>{title ?? language ?? 'Snippet'}</span>
            {title && language && (
              <span className="mason-code-slab-lang">{language}</span>
            )}
          </div>
          <div className="mason-code-slab-actions">
            {headerActions}
            {copyable && (
              <motion.button
                type="button"
                className={`mason-code-slab-copy ${copied ? 'is-copied' : ''}`.trim()}
                aria-label={copied ? messages.codeCopiedAriaLabel : messages.codeCopyAriaLabel}
                whileTap={{ transform: 'scale(0.94)' }}
                transition={masonSpringCeramic}
                onClick={() => void handleCopy()}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.span
                      key="copied"
                      className="mason-code-slab-copy-inner"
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
                      className="mason-code-slab-copy-inner"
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
        className="mason-code-slab-body"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <code>
          {showLineNumbers
            ? lines.map((line, index) => (
                <span key={index} className="mason-code-line">
                  <span className="mason-code-lineno" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="mason-code-text">{line || ' '}</span>
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
});
