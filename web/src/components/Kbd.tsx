import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Command } from 'lucide-react';
import { cn } from '../core';

const KBD_BASE_CLASS =
  'inline-flex items-center justify-center gap-0.5 min-h-[21px] px-1.5 rounded-mason-xs mason-extruded text-mason-body font-mason-mono text-[10.5px] font-[550] leading-none';

export interface KbdProps extends ComponentPropsWithoutRef<'kbd'> {
  children: ReactNode;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { className, children, ...props },
  ref,
) {
  return (
    <kbd ref={ref} data-slot="kbd" className={cn('mason-kbd', KBD_BASE_CLASS, className)} {...props}>
      {children}
    </kbd>
  );
});

export interface ShortcutProps extends ComponentPropsWithoutRef<'span'> {
  keys?: string[];
  command?: boolean;
}

export const Shortcut = forwardRef<HTMLSpanElement, ShortcutProps>(function Shortcut(
  { keys = ['K'], command = true, className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      data-slot="shortcut"
      className={cn('mason-shortcut', KBD_BASE_CLASS, className)}
      {...props}
    >
      {command && <Command size={11} aria-hidden="true" />}
      {keys.map((key, index) => (
        <span key={`${key}-${index}`}>{key}</span>
      ))}
    </span>
  );
});
