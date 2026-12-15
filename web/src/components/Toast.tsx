import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { assignRef } from '../core/refs';
import { cn } from '../core/cn';
import { useCarvedPointerLightRef } from '../core/pointer-light';
import { useMasonMessages } from '../core/i18n';
import { masonSpringStone, masonToast, useReducedMotionPreference } from '../motion';

export type MasonToastTone = 'neutral' | 'emerald' | 'amber' | 'rose';

export interface MasonToastItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  tone: MasonToastTone;
  duration: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface MasonToastOptions {
  id?: string;
  description?: ReactNode;
  tone?: MasonToastTone;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

type Listener = () => void;

export interface MasonToastFn {
  (title: ReactNode, options?: MasonToastOptions): string;
  success: (title: ReactNode, options?: Omit<MasonToastOptions, 'tone'>) => string;
  warning: (title: ReactNode, options?: Omit<MasonToastOptions, 'tone'>) => string;
  error: (title: ReactNode, options?: Omit<MasonToastOptions, 'tone'>) => string;
  dismiss: (id?: string) => void;
}

export interface MasonToastStore {
  toast: MasonToastFn;
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => readonly MasonToastItem[];
  getServerSnapshot: () => readonly MasonToastItem[];
}

const EMPTY_TOASTS: readonly MasonToastItem[] = Object.freeze([]);

/**
 * Creates an isolated Toast store (SSR-safe per-request / per-subtree instance).
 */
export function createToastStore(maxVisible = 5): MasonToastStore {
  let toasts: MasonToastItem[] = [];
  let seq = 0;
  const listeners = new Set<Listener>();
  const cap = Math.max(1, Math.floor(maxVisible));

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const getSnapshot = () => toasts;
  const getServerSnapshot = () => EMPTY_TOASTS;

  const addToast = (title: ReactNode, options: MasonToastOptions = {}): string => {
    const id = options.id ?? `mason-toast-${++seq}`;
    const item: MasonToastItem = {
      id,
      title,
      description: options.description,
      tone: options.tone ?? 'neutral',
      duration: options.duration ?? 4500,
      action: options.action,
    };
    const existing = toasts.findIndex((t) => t.id === id);
    if (existing >= 0) {
      toasts = toasts.map((t, i) => (i === existing ? item : t));
    } else {
      toasts = [...toasts.slice(-(cap - 1)), item];
    }
    emit();
    return id;
  };

  const dismissToast = (id?: string) => {
    if (!id) {
      if (toasts.length === 0) return;
      toasts = [];
    } else {
      const next = toasts.filter((t) => t.id !== id);
      if (next.length === toasts.length) return;
      toasts = next;
    }
    emit();
  };

  const toastFn: MasonToastFn = Object.assign(
    (title: ReactNode, options?: MasonToastOptions) => addToast(title, options),
    {
      success: (title: ReactNode, options?: Omit<MasonToastOptions, 'tone'>) =>
        addToast(title, { ...options, tone: 'emerald' }),
      warning: (title: ReactNode, options?: Omit<MasonToastOptions, 'tone'>) =>
        addToast(title, { ...options, tone: 'amber' }),
      error: (title: ReactNode, options?: Omit<MasonToastOptions, 'tone'>) =>
        addToast(title, { ...options, tone: 'rose' }),
      dismiss: dismissToast,
    },
  );

  return {
    toast: toastFn,
    subscribe,
    getSnapshot,
    getServerSnapshot,
  };
}

export const defaultToastStore = createToastStore();
export const toast: MasonToastFn = defaultToastStore.toast;

const MasonToastStoreContext = createContext<MasonToastStore>(defaultToastStore);

export function MasonToastStoreProvider({
  store,
  children,
}: {
  store: MasonToastStore;
  children: ReactNode;
}) {
  return (
    <MasonToastStoreContext.Provider value={store}>
      {children}
    </MasonToastStoreContext.Provider>
  );
}

export function useMasonToastStore(): MasonToastStore {
  return useContext(MasonToastStoreContext);
}

export function useToasts(storeOverride?: MasonToastStore): readonly MasonToastItem[] {
  const ctxStore = useContext(MasonToastStoreContext);
  const store = storeOverride ?? ctxStore;
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

const ToastCard = forwardRef<
  HTMLDivElement,
  { item: MasonToastItem; paused: boolean; onDismiss: (id: string) => void }
>(function ToastCard({ item, paused, onDismiss }, ref) {
  const remainingRef = useRef(item.duration);
  const startedAtRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotionPreference();
  const messages = useMasonMessages();
  const toastLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  const setToastRef = useCallback(
    (node: HTMLDivElement | null) => {
      toastLightRef(node);
      assignRef(ref, node);
    },
    [toastLightRef, ref],
  );

  useEffect(() => {
    remainingRef.current = item.duration;
  }, [item.duration, item.id]);

  useEffect(() => {
    if (item.duration <= 0 || paused) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, Math.max(remainingRef.current, 120));

    return () => {
      window.clearTimeout(timer);
      if (startedAtRef.current !== null) {
        remainingRef.current = Math.max(
          0,
          remainingRef.current - (Date.now() - startedAtRef.current),
        );
        startedAtRef.current = null;
      }
    };
  }, [item.id, item.duration, paused, onDismiss]);

  const Icon =
    item.tone === 'emerald'
      ? CheckCircle2
      : item.tone === 'amber'
        ? AlertTriangle
        : item.tone === 'rose'
          ? XCircle
          : Info;

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    // Apple momentum projection: flick velocity OR drag offset commits dismissal cleanly
    if (info.offset.x > 74 || info.velocity.x > 360) {
      onDismiss(item.id);
    }
  }

  return (
    <motion.div
      ref={setToastRef}
      layout
      drag={reducedMotion ? false : 'x'}
      dragConstraints={{ left: 0, right: 240 }}
      dragElastic={{ left: 0.08, right: 0.45 }}
      dragSnapToOrigin
      onDragEnd={handleDragEnd}
      role={item.tone === 'rose' ? 'alert' : 'status'}
      variants={masonToast}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ layout: masonSpringStone }}
      className={cn(
        'mason-toast pointer-events-auto flex items-start gap-2.5 px-3 py-[11px] rounded-[13px] mason-sheet text-mason-ink touch-pan-y cursor-grab active:cursor-grabbing',
        `mason-toast--${item.tone}`,
      )}
    >
      <span className="mason-toast-icon mt-px shrink-0" aria-hidden="true">
        <Icon size={15} />
      </span>
      <div className="mason-toast-content flex-1 min-w-0">
        <strong className="mason-toast-title block text-[12.5px] font-semibold text-mason-ink leading-[1.35]">
          {item.title}
        </strong>
        {item.description && (
          <p className="mason-toast-desc mt-[3px] mb-0 text-[11.5px] text-mason-muted leading-[1.45]">
            {item.description}
          </p>
        )}
      </div>
      {item.action && (
        <button
          type="button"
          className="mason-toast-action self-center h-[25px] px-[9px] rounded-[6px] border border-mason-border-strong bg-mason-well text-mason-ink text-[11px] font-semibold cursor-pointer"
          onClick={() => {
            item.action?.onClick();
            onDismiss(item.id);
          }}
        >
          {item.action.label}
        </button>
      )}
      <button
        type="button"
        className="mason-toast-close inline-grid place-items-center size-[22px] border-0 rounded-[6px] bg-transparent text-mason-muted cursor-pointer"
        aria-label={messages.toastClose}
        onClick={() => onDismiss(item.id)}
      >
        <X size={13} aria-hidden="true" />
      </button>
    </motion.div>
  );
});

export interface MasonToasterProps {
  position?: 'bottom-right' | 'bottom-center' | 'top-right';
  store?: MasonToastStore;
  className?: string;
}

export const MasonToaster = forwardRef<HTMLDivElement, MasonToasterProps>(function MasonToaster(
  { position = 'bottom-right', store: storeOverride, className = '' },
  ref,
) {
  const ctxStore = useContext(MasonToastStoreContext);
  const activeStore = storeOverride ?? ctxStore;
  const items = useToasts(activeStore);
  const [hovered, setHovered] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <div
      ref={ref}
      data-slot="toaster"
      className={cn(
        'mason-toaster fixed z-[110] flex flex-col gap-2 w-[min(360px,calc(100vw-28px))] pointer-events-none',
        position === 'bottom-right' && 'mason-toaster--bottom-right right-[18px] bottom-[18px]',
        position === 'bottom-center' &&
          'mason-toaster--bottom-center left-1/2 bottom-[18px] -translate-x-1/2',
        position === 'top-right' && 'mason-toaster--top-right right-[18px] top-[18px]',
        className,
      )}
      aria-live="polite"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            paused={hovered || tabHidden}
            onDismiss={activeStore.toast.dismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  );
});
