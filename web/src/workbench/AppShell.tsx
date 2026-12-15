import { forwardRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
    className = '',
  },
  ref,
) {
  return (
    <div ref={ref} data-slot="app-shell" className={`mason-shell ${className}`.trim()}>
      {titlebar}
      <div className="mason-shell-body">
        <AnimatePresence>
          {sidebar && sidebarOpen && (
            <motion.div
              key="mason-shell-scrim"
              className="mason-shell-scrim"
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
          <aside className={`mason-shell-rail ${sidebarOpen ? 'is-open' : ''}`.trim()}>
            {sidebar}
          </aside>
        )}
        <div className="mason-shell-main">
          {header && <header className="mason-shell-header">{header}</header>}
          <div className="mason-shell-stage">{children}</div>
        </div>
        <AnimatePresence initial={false}>
          {inspector && inspectorOpen && (
            <motion.aside
              key="mason-inspector"
              className="mason-shell-inspector"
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
      {statusBar && <footer className="mason-shell-statusbar">{statusBar}</footer>}
    </div>
  );
});
