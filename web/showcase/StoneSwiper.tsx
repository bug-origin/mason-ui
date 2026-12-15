import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Mail } from 'lucide-react';
import {
  Button,
  StoneCard,
  bakeStoneTexture,
  masonSpringStone,
  useReducedMotionPreference,
  type MasonStoneFinish,
} from '../src';

export interface StonePresetSpec {
  id: MasonStoneFinish;
  name: string;
  en: string;
  origin: string;
  cta: string;
  grain: number;
  mottle: number;
  lightOrigin: { x: number; y: number };
}

export const STONE_PRESETS: StonePresetSpec[] = [
  {
    id: 'basalt',
    name: '精磨黑石',
    en: 'Honed Basalt',
    origin: '哑光火山玄武岩 · 釉白按键',
    cta: '选定黑石',
    grain: 0.34,
    mottle: 0.34,
    lightOrigin: { x: 0.42, y: 0.14 },
  },
  {
    id: 'limestone',
    name: '精磨白石',
    en: 'Honed Alabaster',
    origin: '温润白瓷石灰岩 · 黑曜按键',
    cta: '选定白石',
    grain: 0.3,
    mottle: 0.28,
    lightOrigin: { x: 0.48, y: 0.14 },
  },
];

interface SlideCardProps {
  preset: StonePresetSpec;
  index: number;
  activeIndex: number;
  docked: boolean;
  x: MotionValue<number>;
  slideW: number;
  step: number;
  reducedMotion: boolean;
  bakedTexUrl: string | null;
  onFocusSlide: (index: number) => void;
  onConfirm: (finish: MasonStoneFinish) => void;
  wasDragging: () => boolean;
}

function StoneSwiperSlide({
  preset,
  index,
  activeIndex,
  docked,
  x,
  slideW,
  step,
  reducedMotion,
  bakedTexUrl,
  onFocusSlide,
  onConfirm,
  wasDragging,
}: SlideCardProps) {
  const isActive = index === activeIndex;
  const centerX = -(slideW / 2) - index * step;

  const scale = useTransform(
    x,
    [centerX - step * 1.3, centerX - step, centerX, centerX + step, centerX + step * 1.3],
    docked ? [0.9, 0.94, 1, 0.94, 0.9] : [0.82, 0.88, 1, 0.88, 0.82],
  );

  const opacity = useTransform(
    x,
    [centerX - step * 1.5, centerX - step, centerX, centerX + step, centerX + step * 1.5],
    docked ? [0.4, 0.68, 1, 0.68, 0.4] : [0.3, 0.58, 1, 0.58, 0.3],
  );

  const yOffset = useTransform(
    x,
    [centerX - step, centerX, centerX + step],
    docked ? [0, 0, 0] : [12, 0, 12],
  );

  function handleSlideClick(e: React.MouseEvent) {
    if (wasDragging()) return;
    if ((e.target as HTMLElement).closest('button')) return;
    if (!isActive) {
      onFocusSlide(index);
      return;
    }
    if (!docked) {
      onConfirm(preset.id);
    }
  }

  const bakedStyle = bakedTexUrl
    ? ({ '--ms-baked-stone': `url("${bakedTexUrl}")` } as CSSProperties)
    : undefined;

  return (
    <motion.div
      className={`ms-slide ${isActive ? 'is-active' : ''} ${docked ? 'is-docked' : ''}`.trim()}
      style={{
        width: slideW,
        scale: reducedMotion ? (isActive ? 1 : 0.94) : scale,
        opacity: reducedMotion ? (isActive ? 1 : 0.6) : opacity,
        y: reducedMotion ? 0 : yOffset,
      }}
      onClick={handleSlideClick}
      role="option"
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!isActive) {
            onFocusSlide(index);
          } else if (!docked) {
            onConfirm(preset.id);
          }
        }
      }}
    >
      {docked ? (
        <div
          className={`ms-dock-slab mason-stone-card ${isActive ? 'is-selected' : ''} ${bakedTexUrl ? 'has-baked-tex' : ''}`.trim()}
          data-mason-stone={preset.id}
          style={bakedStyle}
        >
          <div className="ms-dock-slab-row">
            <span className="ms-dock-led-wrap">
              <span className="mason-stone-led" aria-hidden="true" />
              <strong className="ms-dock-name">{preset.name}</strong>
            </span>
            {isActive ? (
              <span className="ms-dock-check" aria-label="当前材质">
                <Check size={12} strokeWidth={2.4} />
              </span>
            ) : (
              <span className="ms-dock-en">{preset.en}</span>
            )}
          </div>
          <span className="ms-dock-sub">{preset.origin}</span>
        </div>
      ) : (
        <StoneCard
          stone={preset.id}
          shader={!reducedMotion}
          ambientDrift={isActive}
          interactiveLight={isActive}
          tilt={isActive && !reducedMotion}
          lightOrigin={preset.lightOrigin}
          grain={preset.grain}
          mottle={preset.mottle}
          title={preset.name}
          className="ms-hero-slab"
          headerActions={<span className="ms-slab-en">{preset.en}</span>}
          footer={
            <div className="ms-slab-footer">
              <span className="ms-slab-origin">{preset.origin}</span>
              <div className="ms-slab-actions">
                {isActive && (
                  <>
                    <Button
                      variant="secondary"
                      size="md"
                      onPress={() => onFocusSlide(index === 0 ? 1 : 0)}
                    >
                      {index === 0 ? '看白石' : '看黑石'}
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onPress={() => onConfirm(preset.id)}
                    >
                      {preset.cta}
                    </Button>
                  </>
                )}
              </div>
            </div>
          }
        >
          {/* Reference-Faithful Carved Controls Specimen */}
          <div className="ms-slab-body" aria-hidden="true">
            <div className="ms-slab-field">
              <span className="ms-slab-field-label">Email address</span>
              <div className="ms-slab-well">
                <Mail size={16} className="ms-slab-well-icon" />
                <span>hello@mason-ui.dev</span>
              </div>
            </div>

            <div className="ms-slab-switch-row">
              <span className="ms-slab-field-label">Notifications</span>
              <div className="ms-slab-pill-track">
                <span className="ms-slab-pill-thumb" />
              </div>
            </div>
          </div>
        </StoneCard>
      )}
    </motion.div>
  );
}

export interface StoneSwiperProps {
  activeStone: MasonStoneFinish;
  docked: boolean;
  onActiveChange: (stone: MasonStoneFinish) => void;
  onConfirm: (stone: MasonStoneFinish) => void;
}

export function StoneSwiper({
  activeStone,
  docked,
  onActiveChange,
  onConfirm,
}: StoneSwiperProps) {
  const reducedMotion = useReducedMotionPreference();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [viewportW, setViewportW] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280,
  );
  const didDragRef = useRef(false);
  const wheelLockRef = useRef(0);

  const bakedTextures = useMemo(() => {
    const map = new Map<MasonStoneFinish, string | null>();
    for (const preset of STONE_PRESETS) {
      map.set(preset.id, bakeStoneTexture(preset.id, 512, 320));
    }
    return map;
  }, []);

  const activeIndex = Math.max(
    0,
    STONE_PRESETS.findIndex((p) => p.id === activeStone),
  );

  const slideW = docked
    ? Math.max(204, Math.min(256, Math.round(viewportW * 0.44)))
    : Math.max(310, Math.min(540, Math.round(viewportW * 0.68)));
  const gap = docked ? 18 : Math.max(22, Math.min(48, Math.round(viewportW * 0.036)));
  const step = slideW + gap;

  const getTargetX = useCallback(
    (idx: number) => -(slideW / 2) - idx * step,
    [slideW, step],
  );

  const x = useMotionValue(getTargetX(activeIndex));

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setViewportW(w);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const prevLayoutRef = useRef({ docked, slideW });
  useEffect(() => {
    const target = getTargetX(activeIndex);
    const layoutChanged =
      prevLayoutRef.current.docked !== docked || prevLayoutRef.current.slideW !== slideW;
    prevLayoutRef.current = { docked, slideW };

    if (reducedMotion || layoutChanged) {
      x.set(target);
      return;
    }

    const controls = animate(x, target, masonSpringStone);
    return () => controls.stop();
  }, [activeIndex, docked, slideW, getTargetX, x, reducedMotion]);

  const goToIndex = useCallback(
    (nextIndex: number, velocity = 0) => {
      const clamped = Math.max(0, Math.min(STONE_PRESETS.length - 1, nextIndex));
      const target = getTargetX(clamped);
      if (clamped !== activeIndex) {
        onActiveChange(STONE_PRESETS[clamped].id);
      }
      if (reducedMotion) {
        x.set(target);
      } else {
        animate(x, target, {
          ...masonSpringStone,
          velocity,
        });
      }
    },
    [activeIndex, getTargetX, onActiveChange, reducedMotion, x],
  );

  useEffect(() => {
    if (docked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToIndex(activeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToIndex(activeIndex - 1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onConfirm(STONE_PRESETS[activeIndex].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docked, activeIndex, goToIndex, onConfirm]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 14) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelLockRef.current < 280) return;
      wheelLockRef.current = now;
      if (e.deltaX > 0) {
        goToIndex(activeIndex + 1);
      } else {
        goToIndex(activeIndex - 1);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [activeIndex, goToIndex]);

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    const threshold = step * 0.2;

    let nextIndex = activeIndex;
    if (offset < -threshold || velocity < -320) {
      nextIndex = Math.min(STONE_PRESETS.length - 1, activeIndex + 1);
    } else if (offset > threshold || velocity > 320) {
      nextIndex = Math.max(0, activeIndex - 1);
    } else {
      const approx = Math.round((-x.get() - slideW / 2) / step);
      nextIndex = Math.max(0, Math.min(STONE_PRESETS.length - 1, approx));
    }

    goToIndex(nextIndex, velocity);
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  }

  return (
    <div
      className={`ms-swiper ${docked ? 'is-docked' : 'is-hero'}`.trim()}
      aria-label="黑白石材滑动选择器"
    >
      <div ref={viewportRef} className="ms-swiper-viewport">
        <div className="ms-swiper-edge ms-swiper-edge--left" aria-hidden="true" />
        <div className="ms-swiper-edge ms-swiper-edge--right" aria-hidden="true" />

        <button
          type="button"
          className="ms-swiper-arrow ms-swiper-arrow--left"
          aria-label="切换到精磨黑石"
          disabled={activeIndex === 0}
          onClick={() => goToIndex(activeIndex - 1)}
        >
          <ChevronLeft size={docked ? 16 : 20} />
        </button>

        <button
          type="button"
          className="ms-swiper-arrow ms-swiper-arrow--right"
          aria-label="切换到精磨白石"
          disabled={activeIndex === STONE_PRESETS.length - 1}
          onClick={() => goToIndex(activeIndex + 1)}
        >
          <ChevronRight size={docked ? 16 : 20} />
        </button>

        <motion.div
          className="ms-swiper-track"
          role="listbox"
          aria-label="黑白石材切面"
          drag="x"
          dragDirectionLock
          dragMomentum={false}
          dragElastic={0.18}
          dragConstraints={{
            left: getTargetX(STONE_PRESETS.length - 1),
            right: getTargetX(0),
          }}
          style={{ x, gap }}
          onDragStart={() => {
            didDragRef.current = true;
          }}
          onDragEnd={handleDragEnd}
        >
          {STONE_PRESETS.map((preset, index) => (
            <StoneSwiperSlide
              key={preset.id}
              preset={preset}
              index={index}
              activeIndex={activeIndex}
              docked={docked}
              x={x}
              slideW={slideW}
              step={step}
              reducedMotion={reducedMotion}
              bakedTexUrl={bakedTextures.get(preset.id) ?? null}
              onFocusSlide={(idx) => goToIndex(idx)}
              onConfirm={onConfirm}
              wasDragging={() => didDragRef.current}
            />
          ))}
        </motion.div>
      </div>

      {!docked && (
        <div className="ms-swiper-dots" role="tablist" aria-label="黑白石材指示点">
          {STONE_PRESETS.map((preset, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={preset.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={preset.name}
                title={preset.name}
                className={`ms-dot ${active ? 'is-active' : ''}`.trim()}
                onClick={() => goToIndex(index)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
