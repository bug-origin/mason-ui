import { forwardRef, useId, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Monitor, Moon, Sun } from 'lucide-react';
import {
  useMasonStone,
  useMasonTheme,
  type MasonThemePreference,
} from '../theme';
import { masonEaseOut, masonSpringPill } from '../motion';
import {
  cn,
  mergeRefs,
  useCarvedPointerLight,
  useMasonMessages,
  useMasonStones,
} from '../core';

export interface ThemeToggleProps {
  className?: string;
  lightLabel?: string;
  darkLabel?: string;
  onToggle?: () => void;
}

export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { className = '', lightLabel, darkLabel, onToggle },
  ref,
) {
  const messages = useMasonMessages();
  const { resolved, toggleQuickTheme } = useMasonTheme();
  const isDark = resolved === 'dark';
  const label = isDark
    ? (lightLabel ?? messages.themeSwitchToLight)
    : (darkLabel ?? messages.themeSwitchToDark);
  const lightRef = useCarvedPointerLight<HTMLButtonElement>({
    trackFocus: false,
    directional: true,
  });

  return (
    <button
      ref={mergeRefs(lightRef, ref)}
      type="button"
      data-slot="theme-toggle"
      className={cn(
        'mason-theme-toggle inline-grid place-items-center w-mason-sm h-mason-sm min-w-[var(--mason-h-sm)] p-0 rounded-mason-sm text-mason-ink cursor-pointer',
        className,
      )}
      aria-label={label}
      title={label}
      onClick={() => {
        toggleQuickTheme();
        onToggle?.();
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            className="mason-theme-icon-glyph"
            aria-hidden="true"
            initial={{ opacity: 0, transform: 'rotate(-42deg) scale(0.68)' }}
            animate={{ opacity: 1, transform: 'rotate(0deg) scale(1)' }}
            exit={{ opacity: 0, transform: 'rotate(42deg) scale(0.68)' }}
            transition={{ duration: 0.19, ease: masonEaseOut }}
          >
            <Sun size={15} />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            className="mason-theme-icon-glyph"
            aria-hidden="true"
            initial={{ opacity: 0, transform: 'rotate(42deg) scale(0.68)' }}
            animate={{ opacity: 1, transform: 'rotate(0deg) scale(1)' }}
            exit={{ opacity: 0, transform: 'rotate(-42deg) scale(0.68)' }}
            transition={{ duration: 0.19, ease: masonEaseOut }}
          >
            <Moon size={15} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
});

export interface ThemeModeOptionCopy {
  lightTitle?: string;
  lightHint?: string;
  darkTitle?: string;
  darkHint?: string;
  systemTitle?: (systemScheme: 'light' | 'dark') => string;
  systemHint?: string;
}

function ThemeOptionCard({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const lightRef = useCarvedPointerLight<HTMLButtonElement>({
    trackFocus: false,
    restEdge: 'top',
  });
  return (
    <button
      ref={lightRef}
      type="button"
      role="radio"
      aria-checked={active}
      data-mason-depth="raised"
      className={cn(
        'mason-theme-option relative flex items-start gap-2.5 px-[13px] py-3 rounded-mason-md mason-extruded text-start cursor-pointer',
        active && 'is-active',
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export interface ThemeModeSelectorProps {
  ariaLabel?: string;
  layoutId?: string;
  copy?: ThemeModeOptionCopy;
  className?: string;
}

export const ThemeModeSelector = forwardRef<HTMLDivElement, ThemeModeSelectorProps>(
  function ThemeModeSelector({ ariaLabel, layoutId, copy, className = '' }, ref) {
    const messages = useMasonMessages();
    const { preference, systemScheme, setPreference } = useMasonTheme();
    const fallbackId = useId();
    const ringId = layoutId ?? `mason-theme-ring-${fallbackId}`;

    const options: {
      id: MasonThemePreference;
      label: string;
      hint: string;
      icon: typeof Sun;
    }[] = [
      {
        id: 'light',
        label: copy?.lightTitle ?? messages.themeLightTitle,
        hint: copy?.lightHint ?? messages.themeLightHint,
        icon: Sun,
      },
      {
        id: 'dark',
        label: copy?.darkTitle ?? messages.themeDarkTitle,
        hint: copy?.darkHint ?? messages.themeDarkHint,
        icon: Moon,
      },
      {
        id: 'system',
        label: copy?.systemTitle?.(systemScheme) ?? messages.themeSystemTitle(systemScheme),
        hint: copy?.systemHint ?? messages.themeSystemHint,
        icon: Monitor,
      },
    ];

    return (
      <div
        ref={ref}
        data-slot="theme-mode-selector"
        className={cn(
          'mason-theme-grid grid grid-cols-3 max-[720px]:grid-cols-1 gap-2.5',
          className,
        )}
        role="radiogroup"
        aria-label={ariaLabel ?? messages.themeModeAriaLabel}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = preference === opt.id;
          return (
            <ThemeOptionCard key={opt.id} active={active} onClick={() => setPreference(opt.id)}>
              <span
                className="mason-theme-icon inline-grid place-items-center size-7 rounded-full text-white shrink-0"
                aria-hidden="true"
              >
                <Icon size={15} />
              </span>
              <div className="mason-theme-copy">
                <strong className="block text-[12px] font-semibold text-mason-ink leading-[1.3]">
                  {opt.label}
                </strong>
                <small className="block mt-[3px] text-[10.5px] text-mason-muted leading-[1.4]">
                  {opt.hint}
                </small>
              </div>
              {active && (
                <motion.span
                  layoutId={ringId}
                  className="mason-theme-active-ring absolute -inset-px rounded-mason-md border-2 border-[var(--mason-selection-border)] pointer-events-none"
                  transition={masonSpringPill}
                  aria-hidden="true"
                />
              )}
            </ThemeOptionCard>
          );
        })}
      </div>
    );
  },
);

export interface StoneFinishSelectorProps {
  ariaLabel?: string;
  layoutId?: string;
  className?: string;
}

export const StoneFinishSelector = forwardRef<HTMLDivElement, StoneFinishSelectorProps>(
  function StoneFinishSelector({ ariaLabel, layoutId, className = '' }, ref) {
    const messages = useMasonMessages();
    const { finish, setFinish } = useMasonStone();
    const fallbackId = useId();
    const ringId = layoutId ?? `mason-stone-ring-${fallbackId}`;

    const stones = useMasonStones();
    const options = stones.map((def) => {
      if (def.id === 'basalt') {
        return { id: def.id, label: messages.stoneBasaltLabel, hint: messages.stoneBasaltHint };
      }
      if (def.id === 'limestone') {
        return {
          id: def.id,
          label: messages.stoneLimestoneLabel,
          hint: messages.stoneLimestoneHint,
        };
      }
      return { id: def.id, label: def.label ?? def.id, hint: def.hint ?? '' };
    });

    return (
      <div
        ref={ref}
        data-slot="stone-finish-selector"
        className={cn(
          'mason-theme-grid mason-stone-finish-grid grid grid-cols-2 max-[720px]:grid-cols-1 gap-2.5',
          className,
        )}
        role="radiogroup"
        aria-label={ariaLabel ?? messages.stoneSelectorAriaLabel}
      >
        {options.map((opt) => {
          const active = finish === opt.id;
          return (
            <ThemeOptionCard key={opt.id} active={active} onClick={() => setFinish(opt.id)}>
              <span
                className="mason-stone-swatch-dot mason-stone-card"
                data-mason-stone={opt.id}
                aria-hidden="true"
              >
                <i className="mason-stone-led" />
              </span>
              <div className="mason-theme-copy">
                <strong className="block text-[12px] font-semibold text-mason-ink leading-[1.3]">
                  {opt.label}
                </strong>
                {opt.hint && (
                  <small className="block mt-[3px] text-[10.5px] text-mason-muted leading-[1.4]">
                    {opt.hint}
                  </small>
                )}
              </div>
              {active && (
                <motion.span
                  layoutId={ringId}
                  className="mason-theme-active-ring absolute -inset-px rounded-mason-md border-2 border-[var(--mason-selection-border)] pointer-events-none"
                  transition={masonSpringPill}
                  aria-hidden="true"
                />
              )}
            </ThemeOptionCard>
          );
        })}
      </div>
    );
  },
);
