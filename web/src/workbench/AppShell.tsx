import { forwardRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../core';
import { masonBackdrop, masonInspectorDrawer } from '../motion';

export interface AppShellProps {
  /** Optional desktop window drag bar (e.g. Tauri/Electron frameless titlebar). */
  titlebar?: ReactNode;
  /** Left obsidian chassis navigation rail (240px desktop, drawer on mobile). */
  sidebar?: ReactNode;
  /** Mobile drawer state for the left rail. */
  sidebarOpen?: boolean;
  onSidebarClose?: () => void;
  /** 48px translucent stage header bar. */
  header?: ReactNode;
  /** Optional right-hand governance / inspector panel (352px). */
  inspector?: ReactNode;
  inspectorOpen?: boolean;
  /** Optional compact bottom telemetry/connection statusbar. */
  statusBar?: ReactNode;
  /** Main fluid stage content. */
  children: ReactNode;
  className?: string;
}

export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  {
    titlebar,
    sidebar,
    sidebarOpen = false,
    onSidebarClose,
    header,
    inspector,
    inspectorOpen = Boolean(inspector),
    statusBar,
    children,
    className,
  },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="app-shell"
      className={cn(
        'mason-shell h-dvh min-h-[520px] flex flex-col overflow-hidden bg-mason-canvas text-mason-ink',
        className,
      )}
    >
      {titlebar}
      <div className="mason-shell-body relative flex-1 min-h-0 flex overflow-hidden">
        <AnimatePresence>
          {sidebar && sidebarOpen && (
            <motion.div
              key="mason-shell-scrim"
              className="mason-shell-scrim fixed inset-0 bg-mason-backdrop z-[15]"
              aria-hidden="true"
              variants={masonBackdrop}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={onSidebarClose}
            />
          )}
        </AnimatePresence>
        {sidebar && (
          <aside
            className={cn(
              'mason-shell-rail w-[244px] shrink-0 flex flex-col bg-[var(--mason-rail-bg)] border-e border-mason-rail-border text-mason-rail-ink overflow-y-auto z-20',
              sidebarOpen && 'is-open',
            )}
          >
            {sidebar}
          </aside>
        )}
        <div className="mason-shell-main flex-1 min-w-0 flex flex-col bg-mason-canvas">
          {header && (
            <header className="mason-shell-header h-12 shrink-0 flex items-center justify-between gap-3 px-[18px] bg-[var(--mason-header-bg)] backdrop-blur-[12px] border-b border-mason-border [box-shadow:var(--mason-header-bevel)]">
              {header}
            </header>
          )}
          <div className="mason-shell-stage flex-1 min-h-0 overflow-y-auto">{children}</div>
        </div>
        <AnimatePresence initial={false}>
          {inspector && inspectorOpen && (
            <motion.aside
              key="mason-inspector"
              className="mason-shell-inspector w-[352px] shrink-0 flex flex-col bg-mason-inspector border-s border-mason-border overflow-y-auto max-[960px]:hidden"
              variants={masonInspectorDrawer}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {inspector}
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      {statusBar && (
        <footer className="mason-shell-statusbar h-7 shrink-0 flex items-center justify-between px-3.5 bg-mason-statusbar border-t border-mason-border text-[11px] text-mason-muted">
          {statusBar}
        </footer>
      )}
    </div>
  );
});
