import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn, useMasonMessages } from '../core';
import type { MasonBeaconStatus } from './Badge';

export type MasonAvatarSize = 'sm' | 'md' | 'lg';

export function avatarToneIndex(seed?: string | null): number | null {
  if (!seed) return null;
  return (
    Array.from(seed).reduce(
      (hash, char) => (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0,
      0,
    ) % 5
  );
}

export interface AvatarProps extends ComponentPropsWithoutRef<'span'> {
  name?: string;
  src?: string;
  emoji?: string;
  fallback?: ReactNode;
  size?: MasonAvatarSize;
  tone?: 0 | 1 | 2 | 3 | 4 | 'auto' | 'default';
  status?: MasonBeaconStatus;
  alt?: string;
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  {
    name,
    src,
    emoji,
    fallback,
    size = 'md',
    tone = 'auto',
    status,
    alt,
    className,
    ...props
  },
  ref,
) {
  const messages = useMasonMessages();
  const resolvedTone =
    tone === 'auto' ? avatarToneIndex(name) : tone === 'default' ? null : tone;
  const initials = name ? Array.from(name.trim()).slice(0, 2).join('').toUpperCase() : '';
  const accessibleAlt =
    alt ?? (name ? messages.avatarNamedAlt(name) : messages.avatarDefaultAlt);
  const mediaKind = src ? 'photo' : emoji ? 'emoji' : undefined;

  return (
    <span
      ref={ref}
      className={cn(
        'mason-avatar relative inline-flex items-center justify-center shrink-0 text-mason-ink font-[560] leading-none select-none',
        `mason-avatar--${size}`,
        resolvedTone === null ? 'mason-avatar--default' : `mason-avatar--tone-${resolvedTone}`,
        className,
      )}
      data-media={mediaKind}
      data-status={status || undefined}
      {...props}
    >
      {src ? (
        <img className="mason-avatar-photo size-full object-cover" src={src} alt={accessibleAlt} />
      ) : emoji ? (
        <span
          className="mason-avatar-emoji text-[1.15em] leading-none"
          role="img"
          aria-label={accessibleAlt}
        >
          {emoji}
        </span>
      ) : fallback ? (
        fallback
      ) : (
        <span className="mason-avatar-initials inline-block leading-none" aria-hidden="true">
          {initials || '?'}
        </span>
      )}
      {status && (
        <i
          className={cn(
            'mason-avatar-presence absolute -end-[2.5px] -bottom-[2.5px] z-[2] size-[9px] rounded-full border-2 border-[var(--mason-presence-ring)]',
            `mason-status-dot--${status}`,
          )}
          aria-hidden="true"
        />
      )}
    </span>
  );
});
