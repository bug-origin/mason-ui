import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from 'react-aria-components';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { masonBackdrop, masonModal } from '../motion';
import { IconButton } from './Button';
import {
  assignRef,
  cn,
  getMasonSurfaceAttributes,
  isLightStoneFinish,
  slotClass,
  useCarvedPointerLightRef,
  useMasonMessages,
  useMasonSurface,
  type MasonStoneFinish,
  type SlotClassNames,
} from '../core';

const MotionModalOverlay = motion.create(AriaModalOverlay);
const MotionModal = motion.create(AriaModal);

export type DialogSlot =
  | 'backdrop'
  | 'modal'
  | 'dialog'
  | 'header'
  | 'heading'
  | 'title'
  | 'close'
  | 'subtitle'
  | 'body'
  | 'footer';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  ariaLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'wide';
  wide?: boolean;
  /** Zero-latency 0ms rendering for high-frequency keyboard surfaces (e.g. Command Palette ⌘K). */
  instant?: boolean;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  closeLabel?: string;
  showCloseButton?: boolean;
  stone?: MasonStoneFinish;
  backdropClassName?: string;
  dialogClassName?: string;
  headingClassName?: string;
  bodyClassName?: string;
  classNames?: SlotClassNames<DialogSlot>;
}

const DIALOG_SIZE_CLASS = {
  sm: 'mason-dialog--sm w-[min(100%,380px)]',
  md: 'mason-dialog--md w-[min(100%,460px)]',
  wide: 'mason-dialog--wide w-[min(100%,620px)]',
} as const;

export const DialogHeader = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function DialogHeader({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="header"
        className={cn('mason-dialog-header px-6 pt-[22px] pb-3.5 shrink-0', className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export const DialogBody = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function DialogBody({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="body"
        className={cn('mason-dialog-body px-6 pt-1.5 pb-6 overflow-y-auto flex-1 min-h-0', className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);

export const DialogFooter = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<'div'>>(
  function DialogFooter({ className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="footer"
        className={cn(
          'mason-dialog-footer px-6 py-3.5 mason-seam-t bg-[var(--mason-sheet-footer-bg,transparent)] flex items-center justify-end gap-2.5 shrink-0',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);

const DialogBase = forwardRef<HTMLElement, DialogProps>(function DialogBase(
  {
    open,
    onClose,
    title,
    subtitle,
    ariaLabel,
    children,
    footer,
    size,
    wide = false,
    instant = false,
    isDismissable = true,
    isKeyboardDismissDisabled = false,
    closeLabel,
    showCloseButton = true,
    stone,
    backdropClassName,
    dialogClassName,
    headingClassName,
    bodyClassName,
    classNames,
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedCloseLabel = closeLabel ?? messages.dialogClose;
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

  const resolvedSize = size ?? (wide ? 'wide' : 'md');
  const dialogRef = useRef<HTMLElement>(null);
  const dialogLightRef = useCarvedPointerLightRef<HTMLElement>({
    trackFocus: false,
    restEdge: 'top',
    disabled: !open,
  });
  const setDialogRef = useCallback(
    (node: HTMLElement | null) => {
      dialogRef.current = node;
      dialogLightRef(node);
      assignRef(ref, node);
    },
    [dialogLightRef, ref],
  );

  useEffect(() => {
    if (!open || isKeyboardDismissDisabled || typeof window === 'undefined') return;
    const handleDialogKeyDown = (e: globalThis.KeyboardEvent) => {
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
    window.addEventListener('keydown', handleDialogKeyDown);
    return () => window.removeEventListener('keydown', handleDialogKeyDown);
  }, [open, isKeyboardDismissDisabled, onClose]);

  const dialogInner = (
    <AriaDialog
      ref={setDialogRef}
      aria-label={title ? undefined : ariaLabel}
      data-slot="dialog"
      data-mason-depth="float"
      className={cn(
        'mason-dialog relative flex flex-col max-h-[calc(100dvh-48px)] rounded-[20px] max-[560px]:rounded-[16px] mason-sheet text-mason-ink outline-none overflow-hidden [contain:layout_style]',
        wide && 'mason-dialog--wide',
        instant && 'mason-instant',
        classNames?.dialog,
        dialogClassName,
      )}
    >
      {(title || subtitle || showCloseButton) && (
        <div
          data-slot="header"
          className={slotClass(
            'mason-dialog-header px-6 pt-[22px] pb-3.5 shrink-0',
            classNames,
            'header',
          )}
        >
          <div
            data-slot="heading"
            className={cn(
              'mason-dialog-heading-row flex items-start justify-between gap-4',
              classNames?.heading,
              headingClassName,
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
        className={cn(
          'mason-dialog-body px-6 pt-1.5 pb-6 overflow-y-auto flex-1 min-h-0',
          classNames?.body,
          bodyClassName,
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
  );

  const backdropBase =
    'mason-dialog-backdrop fixed inset-0 z-[90] grid place-items-center p-6 max-[560px]:p-3.5 bg-[var(--mason-backdrop-scrim,var(--mason-backdrop-bg))] backdrop-blur-[10px] backdrop-saturate-[1.1]';
  const modalBase = 'mason-dialog-modal max-h-[calc(100dvh-48px)] flex flex-col';

  if (instant) {
    return (
      <AriaModalOverlay
        isOpen={open}
        onOpenChange={(next) => {
          if (!next) onClose();
        }}
        isDismissable={isDismissable}
        isKeyboardDismissDisabled={isKeyboardDismissDisabled}
        {...surfaceAttrs}
        data-slot="backdrop"
        className={cn(
          backdropBase,
          'mason-instant',
          classNames?.backdrop,
          backdropClassName,
        )}
      >
        <AriaModal
          data-slot="modal"
          className={cn(
            modalBase,
            DIALOG_SIZE_CLASS[resolvedSize],
            'mason-instant',
            classNames?.modal,
          )}
        >
          {dialogInner}
        </AriaModal>
      </AriaModalOverlay>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <MotionModalOverlay
          key="mason-dialog-overlay"
          isOpen
          onOpenChange={(next) => {
            if (!next) onClose();
          }}
          isDismissable={isDismissable}
          isKeyboardDismissDisabled={isKeyboardDismissDisabled}
          {...surfaceAttrs}
          data-slot="backdrop"
          className={cn(backdropBase, classNames?.backdrop, backdropClassName)}
          variants={masonBackdrop}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <MotionModal
            data-slot="modal"
            className={cn(
              modalBase,
              DIALOG_SIZE_CLASS[resolvedSize],
              classNames?.modal,
            )}
            variants={masonModal}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {dialogInner}
          </MotionModal>
        </MotionModalOverlay>
      )}
    </AnimatePresence>
  );
});

export const Dialog = Object.assign(DialogBase, {
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
});
