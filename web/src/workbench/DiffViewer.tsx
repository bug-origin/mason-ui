import { forwardRef, type ReactNode } from 'react';
import { useCarvedPointerLightRef, useMasonMessages } from '../core';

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
    className = '',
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
    <div ref={ref} data-slot="diff-viewer" className={`mason-diff ${className}`.trim()}>
      {files.length > 0 && (
        <div ref={filesLightRef} className="mason-diff-files">
          <div className="mason-diff-head">
            <span>{filesTitle ?? messages.diffFilesTitle(files.length)}</span>
            {branch && <small className="mason-tabular">{branch}</small>}
          </div>
          {files.map((file) => {
            const statusKey = file.status.toLowerCase();
            return (
              <div className="mason-diff-file-row" key={file.path}>
                <span className={`mason-diff-status mason-diff-status--${statusKey}`}>
                  {file.status}
                </span>
                <span className="mason-diff-file-path" title={file.path}>
                  {file.path}
                </span>
                <span className="mason-diff-file-stats mason-tabular">
                  {file.additions > 0 && <b className="is-add">+{file.additions}</b>}
                  {file.deletions > 0 && <b className="is-del">-{file.deletions}</b>}
                </span>
                {renderFileAction?.(file)}
              </div>
            );
          })}
        </div>
      )}

      {diff && (
        <div ref={patchLightRef} className="mason-diff-patch">
          <div className="mason-diff-head">
            <span>{diffTitle}</span>
            {truncated && <small>{resolvedTruncatedLabel}</small>}
          </div>
          <pre className="mason-diff-code">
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
                  className={kind ? `mason-diff-line mason-diff-line--${kind}` : 'mason-diff-line'}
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
