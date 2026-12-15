import { forwardRef, useEffect, useRef, type ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from 'react-aria-components';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { X } from 'lucide-react';
import { masonBackdrop, masonEasePanel, masonSpringSheet } from '../motion';
import { IconButton } from './Button';
import {
  cn,
  getMasonSurfaceAttributes,
  isLightStoneFinish,
  mergeRefs,
  slotClass,
  useCarvedPointerLightRef,
  useMasonMessages,
  useMasonSurface,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';

const MotionModalOverlay = motion.create(AriaModalOverlay);
const MotionModal = motion.create(AriaModal);

export type MasonDrawerSide = 'right' | 'left' | 'bottom';

export type DrawerSlot =
  | 'backdrop'
  | 'modal'
  | 'dialog'
  | 'handle'
  | 'header'
  | 'heading'
  | 'title'
  | 'close'
  | 'subtitle'
  | 'body'
  | 'footer';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: MasonDrawerSide;
  size?: 'sm' | 'md' | 'lg';
  title?: ReactNode;
  subtitle?: ReactNode;
  ariaLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  isDismissable?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  stone?: MasonStoneFinish;
  className?: string;
  classNames?: SlotClassNames<DrawerSlot>;
}

const SIDE_VARIANTS: Record<MasonDrawerSide, Variants> = {
  right: {
    initial: { opacity: 0.4, transform: 'translateX(calc(100% + 20px))' },
    animate: { opacity: 1, transform: 'translateX(0%)', transition: masonSpringSheet },
    exit: {
      opacity: 0,
      transform: 'translateX(calc(100% + 20px))',
      transition: { duration: 0.2, ease: masonEasePanel },
    },
  },
  left: {
    initial: { opacity: 0.4, transform: 'translateX(calc(-100% - 20px))' },
    animate: { opacity: 1, transform: 'translateX(0%)', transition: masonSpringSheet },
    exit: {
      opacity: 0,
      transform: 'translateX(calc(-100% - 20px))',
      transition: { duration: 0.2, ease: masonEasePanel },
    },
  },
  bottom: {
    initial: { opacity: 0.4, transform: 'translateY(calc(100% + 20px))' },
    animate: { opacity: 1, transform: 'translateY(0%)', transition: masonSpringSheet },
    exit: {
      opacity: 0,
      transform: 'translateY(calc(100% + 20px))',
      transition: { duration: 0.2, ease: masonEasePanel },
    },
  },
};

export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    open,
    onClose,
    side = 'right',
    size = 'md',
    title,
    subtitle,
    ariaLabel,
    children,
    footer,
    isDismissable = true,
    showCloseButton = true,
    closeLabel,
    stone,
    className,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedCloseLabel = closeLabel ?? messages.drawerClose;
  const inherited = useMasonSurface();
  const resolvedStone = stone ?? inherited.stone;
  const resolvedTheme = stone
    ? isLightStoneFinish(stone)
      ? 'light'
      : 'dark'
    : inherited.theme;
  const surfaceAttrs = getMasonSurfaceAttributes({
    stone: resolvedStone,
    theme: resolvedTheme,
  });
  const dialogRef = useRef<HTMLElement>(null);
  const drawerLightRef = useCarvedPointerLightRef<HTMLDivElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: !open,
  });

  useEffect(() => {
    if (!open || !isDismissable || typeof window === 'undefined') return;
    const handleDrawerKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (
        document.querySelector(
          '[data-slot="popover"]:not([data-exiting]), [data-slot="menu-popover"]:not([data-exiting])',
        )
      ) {
        return;
      }
      const openDialogs = document.querySelectorAll('[data-slot="dialog"]');
      if (openDialogs.length > 0 && openDialogs[openDialogs.length - 1] !== dialogRef.current) {
        return;
      }
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', handleDrawerKeyDown);
    return () => window.removeEventListener('keydown', handleDrawerKeyDown);
  }, [open, isDismissable, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <MotionModalOverlay
          key="mason-drawer-overlay"
          isOpen
          onOpenChange={(next) => {
            if (!next) onClose();
          }}
          isDismissable={isDismissable}
          {...surfaceAttrs}
          data-slot="backdrop"
          className={cn(
            'mason-drawer-backdrop fixed inset-0 z-[92] flex p-3 max-[560px]:p-2 bg-[var(--mason-backdrop-scrim,var(--mason-backdrop-bg))] backdrop-blur-[10px] backdrop-saturate-[1.1]',
            side === 'right'
              ? 'mason-drawer-backdrop--right justify-end items-stretch'
              : side === 'left'
                ? 'mason-drawer-backdrop--left justify-start items-stretch'
                : 'mason-drawer-backdrop--bottom items-end justify-center',
            classNames?.backdrop,
          )}
          variants={masonBackdrop}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <MotionModal
            ref={mergeRefs(drawerLightRef, ref)}
            data-slot="modal"
            data-mason-depth="float"
            className={cn(
              'mason-drawer-modal relative flex flex-col mason-sheet text-mason-ink outline-none overflow-hidden [contain:layout_style]',
              `mason-drawer--${side}`,
              `mason-drawer--${size}`,
              side === 'bottom'
                ? 'w-[min(620px,100%)] max-h-[min(82dvh,100%)] rounded-[22px] max-[560px]:rounded-[18px]'
                : cn(
                    'h-full rounded-[20px] max-[560px]:rounded-[16px]',
                    size === 'sm'
                      ? 'w-[min(340px,100%)]'
                      : size === 'lg'
                        ? 'w-[min(540px,100%)]'
                        : 'w-[min(416px,100%)]',
                  ),
              classNames?.modal,
              className,
            )}
            variants={SIDE_VARIANTS[side]}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <AriaDialog
              ref={dialogRef}
              aria-label={title ? undefined : ariaLabel}
              data-slot="dialog"
              className={slotClass(
                'mason-drawer-dialog flex flex-col h-full bg-transparent border-0 shadow-none outline-none',
                classNames,
                'dialog',
              )}
            >
              {side === 'bottom' && (
                <span
                  data-slot="handle"
                  className={slotClass(
                    'mason-drawer-handle block w-9 h-1 mt-2.5 mx-auto -mb-0.5 rounded-full bg-[var(--mason-sheet-seam,var(--mason-border-strong))] [box-shadow:0_1px_0_var(--mason-sheet-seam-etch,transparent)] opacity-90',
                    classNames,
                    'handle',
                  )}
                  aria-hidden="true"
                />
              )}
              {(title || subtitle || showCloseButton) && (
                <div
                  data-slot="header"
                  className={slotClass(
                    'mason-dialog-header px-6 pt-5 pb-4 mason-seam-b shrink-0',
                    classNames,
                    'header',
                  )}
                >
                  <div
                    data-slot="heading"
                    className={slotClass(
                      'mason-dialog-heading-row flex items-start justify-between gap-4',
                      classNames,
                      'heading',
                    )}
                  >
                    <div className="mason-dialog-title-group min-w-0 flex-1">
                      {title && (
                        <AriaHeading
                          slot="title"
                          data-slot="title"
                          className={slotClass(
                            'mason-dialog-title m-0 font-mason-display text-[15.5px] font-semibold tracking-[-0.02em] leading-[1.35] text-mason-ink',
                            classNames,
                            'title',
                          )}
                        >
                          {title}
                        </AriaHeading>
                      )}
                      {subtitle && (
                        <p
                          data-slot="subtitle"
                          className={slotClass(
                            'mason-dialog-subtitle mt-[5px] mb-0 text-[12.5px] text-mason-muted leading-[1.55]',
                            classNames,
                            'subtitle',
                          )}
                        >
                          {subtitle}
                        </p>
                      )}
                    </div>
                    {showCloseButton && (
                      <IconButton
                        size="sm"
                        label={resolvedCloseLabel}
                        onPress={onClose}
                        className={slotClass(
                          'mason-dialog-close w-7 h-7 min-w-7 -mt-0.5 -me-1 p-0 rounded-[9px] shrink-0',
                          classNames,
                          'close',
                        )}
                      >
                        <X size={14} strokeWidth={2} aria-hidden="true" />
                      </IconButton>
                    )}
                  </div>
                </div>
              )}
              <div
                data-slot="body"
                className={slotClass(
                  'mason-dialog-body px-6 pt-5 pb-6 overflow-y-auto flex-1 min-h-0',
                  classNames,
                  'body',
                )}
              >
                {children}
              </div>
              {footer && (
                <div
                  data-slot="footer"
                  className={slotClass(
                    'mason-dialog-footer px-6 py-3.5 mason-seam-t bg-[var(--mason-sheet-footer-bg,transparent)] flex items-center justify-end gap-2.5 shrink-0',
                    classNames,
                    'footer',
                  )}
                >
                  {footer}
                </div>
              )}
            </AriaDialog>
          </MotionModal>
        </MotionModalOverlay>
      )}
    </AnimatePresence>
  );
});
