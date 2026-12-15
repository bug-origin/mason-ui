import { forwardRef, type ReactNode } from 'react';
import { cn, useCarvedPointerLightRef, useMasonMessages } from '../core';

export interface DiffFileEntry {
  path: string;
  status: string;
  additions: number;
  deletions: number;
}

export interface DiffViewerProps {
  files?: readonly DiffFileEntry[];
  diff?: string;
  branch?: string | null;
  truncated?: boolean;
  filesTitle?: string;
  diffTitle?: string;
  truncatedLabel?: string;
  renderFileAction?: (file: DiffFileEntry) => ReactNode;
  className?: string;
}

const DIFF_STATUS_CLASS: Record<string, string> = {
  a: 'bg-mason-emerald-bg text-mason-emerald',
  added: 'bg-mason-emerald-bg text-mason-emerald',
  m: 'bg-mason-amber-bg text-mason-amber',
  modified: 'bg-mason-amber-bg text-mason-amber',
  d: 'bg-mason-rose-bg text-mason-rose',
  deleted: 'bg-mason-rose-bg text-mason-rose',
  r: 'bg-mason-lavender-bg text-mason-lavender',
  renamed: 'bg-mason-lavender-bg text-mason-lavender',
};

export const DiffViewer = forwardRef<HTMLDivElement, DiffViewerProps>(function DiffViewer(
  {
    files = [],
    diff,
    branch,
    truncated = false,
    filesTitle,
    diffTitle = 'Unified Diff',
    truncatedLabel,
    renderFileAction,
    className,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedTruncatedLabel = truncatedLabel ?? messages.diffTruncatedLabel;
  const filesLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  const patchLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });

  return (
    <div
      ref={ref}
      data-slot="diff-viewer"
      className={cn('mason-diff flex flex-col gap-2.5', className)}
    >
      {files.length > 0 && (
        <div
          ref={filesLightRef}
          className="mason-diff-files rounded-[14px] mason-extruded overflow-hidden"
        >
          <div className="mason-diff-head flex items-center justify-between gap-2 px-[11px] py-2 border-b border-mason-border bg-mason-sheet-header text-[11.5px] font-semibold text-mason-ink">
            <span>{filesTitle ?? messages.diffFilesTitle(files.length)}</span>
            {branch && (
              <small className="mason-tabular font-mason-mono text-[10.5px] font-medium text-mason-muted">
                {branch}
              </small>
            )}
          </div>
          {files.map((file) => {
            const statusKey = file.status.toLowerCase();
            return (
              <div
                className="mason-diff-file-row flex items-center gap-2 px-[11px] py-[7px] border-b border-mason-divider last:border-b-0 text-[11.5px]"
                key={file.path}
              >
                <span
                  className={cn(
                    'mason-diff-status inline-grid place-items-center size-[18px] rounded-[5px] font-mason-mono text-[10px] font-bold shrink-0 bg-mason-well text-mason-muted',
                    `mason-diff-status--${statusKey}`,
                    DIFF_STATUS_CLASS[statusKey],
                  )}
                >
                  {file.status}
                </span>
                <span
                  className="mason-diff-file-path flex-1 min-w-0 truncate font-mason-mono text-[11px] text-mason-ink"
                  title={file.path}
                >
                  {file.path}
                </span>
                <span className="mason-diff-file-stats mason-tabular inline-flex items-center gap-[5px] font-mason-mono text-[10.5px]">
                  {file.additions > 0 && <b className="is-add text-mason-emerald">+{file.additions}</b>}
                  {file.deletions > 0 && <b className="is-del text-mason-rose">-{file.deletions}</b>}
                </span>
                {renderFileAction?.(file)}
              </div>
            );
          })}
        </div>
      )}

      {diff && (
        <div
          ref={patchLightRef}
          className="mason-diff-patch rounded-[14px] mason-extruded overflow-hidden"
        >
          <div className="mason-diff-head flex items-center justify-between gap-2 px-[11px] py-2 border-b border-mason-border bg-mason-sheet-header text-[11.5px] font-semibold text-mason-ink">
            <span>{diffTitle}</span>
            {truncated && (
              <small className="font-mason-mono text-[10.5px] font-medium text-mason-muted">
                {resolvedTruncatedLabel}
              </small>
            )}
          </div>
          <pre className="mason-diff-code m-0 py-1.5 max-h-[320px] overflow-auto bg-mason-well font-mason-mono text-[11px] leading-[1.55]">
            {diff.split('\n').map((line, index) => {
              const kind =
                line.startsWith('+++') || line.startsWith('---')
                  ? 'meta'
                  : line.startsWith('+')
                    ? 'add'
                    : line.startsWith('-')
                      ? 'del'
                      : line.startsWith('@@')
                        ? 'hunk'
                        : line.startsWith('diff --git')
                          ? 'file'
                          : '';
              return (
                <div
                  key={index}
                  className={cn(
                    'mason-diff-line px-[11px] whitespace-pre',
                    kind && `mason-diff-line--${kind}`,
                  )}
                >
                  {line || ' '}
                </div>
              );
            })}
          </pre>
        </div>
      )}
    </div>
  );
});
