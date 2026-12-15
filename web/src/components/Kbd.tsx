import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Command } from 'lucide-react';

export interface KbdProps extends ComponentPropsWithoutRef<'kbd'> {
  children: ReactNode;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { className = '', children, ...props },
  ref,
) {
  return (
    <kbd ref={ref} data-slot="kbd" className={`mason-kbd ${className}`.trim()} {...props}>
      {children}
    </kbd>
  );
});

export interface ShortcutProps extends ComponentPropsWithoutRef<'span'> {
  keys?: string[];
  command?: boolean;
}

export const Shortcut = forwardRef<HTMLSpanElement, ShortcutProps>(function Shortcut(
  { keys = ['K'], command = true, className = '', ...props },
  ref,
) {
  return (
    <span ref={ref} data-slot="shortcut" className={`mason-shortcut ${className}`.trim()} {...props}>
      {command && <Command size={11} aria-hidden="true" />}
      {keys.map((key, index) => (
        <span key={`${key}-${index}`}>{key}</span>
      ))}
    </span>
  );
});
