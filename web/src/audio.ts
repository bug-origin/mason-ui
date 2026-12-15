import { useCallback, useRef } from 'react';

export type StoneSoundKind = 'tap' | 'toggle' | 'tick' | 'commit';

/**
 * Procedural Web Audio Tactile Stone Synthesizer
 * Zero audio assets. Synthesizes dry, damped basalt & glazed ceramic clicks
 * on demand when audio feedback is explicitly enabled by the user.
 */
export function useStoneAudio(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const play = useCallback(
    (kind: StoneSoundKind = 'tap') => {
      if (!enabled || typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      try {
        const ctx = (ctxRef.current ??= new AudioCtx());
        if (ctx.state === 'suspended') void ctx.resume();
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        filter.type = 'bandpass';
        filter.Q.value = kind === 'tick' ? 3.5 : 2.2;

        if (kind === 'tap') {
          // Crisp low-resonance stone keycap press
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(92, now + 0.032);
          filter.frequency.setValueAtTime(860, now);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
          osc.connect(filter).connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.042);
        } else if (kind === 'toggle') {
          // Ceramic pill snapping inside carved stone pocket
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(190, now + 0.04);
          filter.frequency.setValueAtTime(1180, now);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
          osc.connect(filter).connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.052);
        } else if (kind === 'tick') {
          // Precision machined rotary dial detent click
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(980, now);
          osc.frequency.exponentialRampToValueAtTime(340, now + 0.014);
          filter.frequency.setValueAtTime(1850, now);
          gain.gain.setValueAtTime(0.045, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
          osc.connect(filter).connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.02);
        } else {
          // Resonant emerald commit chime (warm stone harmonic)
          osc.type = 'sine';
          osc.frequency.setValueAtTime(330, now);
          osc.frequency.exponentialRampToValueAtTime(495, now + 0.09);
          filter.frequency.setValueAtTime(950, now);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
          osc.connect(filter).connect(gain).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.17);
        }
      } catch {
        /* ignore audio autoplay restrictions */
      }
    },
    [enabled],
  );

  return { play };
}
