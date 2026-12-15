import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { useMasonMessages } from '../core';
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
    className = '',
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

  const classes = [
    'mason-avatar',
    `mason-avatar--${size}`,
    resolvedTone === null ? 'mason-avatar--default' : `mason-avatar--tone-${resolvedTone}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      ref={ref}
      className={classes}
      data-media={mediaKind}
      data-status={status || undefined}
      {...props}
    >
      {src ? (
        <img className="mason-avatar-photo" src={src} alt={accessibleAlt} />
      ) : emoji ? (
        <span className="mason-avatar-emoji" role="img" aria-label={accessibleAlt}>
          {emoji}
        </span>
      ) : fallback ? (
        fallback
      ) : (
        <span className="mason-avatar-initials" aria-hidden="true">
          {initials || '?'}
        </span>
      )}
      {status && (
        <i
          className={`mason-avatar-presence mason-status-dot--${status}`}
          aria-hidden="true"
        />
      )}
    </span>
  );
});
