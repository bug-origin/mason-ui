import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUpRight, Layers } from 'lucide-react';
import {
  Button,
  Spinner,
  ThemeToggle,
  isLightStoneFinish,
  setMasonStoneFinish,
  useReducedMotionPreference,
  useStoneAudio,
  type MasonStoneFinish,
  type MasonStoneTheme,
} from '../src';
import { StoneSwiper } from './StoneSwiper';

type GalleryComponent = typeof import('./ComponentGrid')['ComponentGrid'];

function MasonMark() {
  return (
    <span className="ms-brand-mark" aria-hidden="true">
      <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="mm-bs-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--mason-bs-face-top)" />
            <stop offset="100%" stopColor="var(--mason-bs-face-bot)" />
          </linearGradient>
          <linearGradient id="mm-bs-lip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--mason-bs-lip-hi)" />
            <stop offset="100%" stopColor="var(--mason-bs-lip-lo)" />
          </linearGradient>
          <linearGradient id="mm-bp-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--mason-bp-face-top)" />
            <stop offset="100%" stopColor="var(--mason-bp-face-bot)" />
          </linearGradient>
          <linearGradient id="mm-bp-lip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--mason-bp-lip-hi)" />
            <stop offset="100%" stopColor="var(--mason-bp-lip-lo)" />
          </linearGradient>
          <linearGradient id="mm-cw-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--mason-cw-face-dark)" />
            <stop offset="100%" stopColor="var(--mason-cw-face-lit)" />
          </linearGradient>
          <linearGradient id="mm-cw-lip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--mason-cw-lip-lo)" />
            <stop offset="100%" stopColor="var(--mason-cw-lip-hi)" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="52" height="52" rx="8" fill="var(--mason-cw-lip-lo)" />
        {/* Center CNC-carved flat-floor recessed keystone */}
        <path
          d="M 19.54 24.78 Q 20.14 22.80 22.22 22.80 L 29.56 22.80 Q 30.92 22.80 31.76 23.86 L 39.57 33.77 Q 39.61 33.81 39.65 33.86 L 42.97 38.19 Q 44.91 40.71 42.17 42.31 L 33.78 47.20 Q 32.10 48.19 30.59 46.95 L 17.80 36.44 Q 16.35 35.25 16.90 33.46 L 19.54 24.78 Z"
          fill="url(#mm-cw-lip)"
        />
        <path
          d="M 19.85 27.71 Q 20.99 23.95 24.93 23.95 L 27.45 23.95 Q 30.36 23.95 32.16 26.23 L 38.62 34.42 Q 38.70 34.52 38.79 34.63 L 41.32 37.92 Q 43.21 40.37 40.53 41.94 L 35.81 44.69 Q 32.21 46.79 28.98 44.14 L 20.77 37.40 Q 17.68 34.85 18.84 31.01 L 19.85 27.71 Z"
          fill="url(#mm-cw-face)"
        />
        {/* 3 Extruded surrounding interlocking stone blocks */}
        <path
          d="M 3.00 13.50 Q 3.00 3.00 13.50 3.00 L 30.91 3.00 Q 34.37 3.00 33.65 6.38 L 31.06 18.58 Q 30.59 20.80 28.32 20.80 L 20.73 20.80 Q 18.66 20.80 18.06 22.78 L 15.06 32.62 Q 14.46 34.60 12.38 34.60 L 5.80 34.60 Q 3.00 34.60 3.00 31.80 L 3.00 13.50 Z"
          fill="url(#mm-bs-lip)"
        />
        <path
          d="M 4.15 13.50 Q 4.15 4.15 13.50 4.15 L 26.29 4.15 Q 32.95 4.15 31.57 10.66 L 30.67 14.90 Q 29.66 19.65 24.80 19.65 L 22.25 19.65 Q 17.81 19.65 16.51 23.90 L 14.76 29.65 Q 13.61 33.45 9.64 33.45 L 8.12 33.45 Q 4.15 33.45 4.15 29.48 L 4.15 13.50 Z"
          fill="url(#mm-bs-face)"
        />
        <path
          d="M 3.00 39.40 Q 3.00 36.60 5.80 36.60 L 13.84 36.60 Q 14.84 36.60 15.62 37.24 L 29.98 49.03 Q 31.00 49.87 31.00 51.20 L 31.00 58.20 Q 31.00 61.00 28.20 61.00 L 13.25 61.00 Q 3.00 61.00 3.00 50.75 L 3.00 39.40 Z"
          fill="url(#mm-bs-lip)"
        />
        <path
          d="M 4.15 42.07 Q 4.15 37.75 8.47 37.75 L 12.28 37.75 Q 14.43 37.75 16.09 39.11 L 27.66 48.62 Q 29.85 50.42 29.85 53.25 L 29.85 55.89 Q 29.85 59.85 25.89 59.85 L 13.43 59.85 Q 4.15 59.85 4.15 50.57 L 4.15 42.07 Z"
          fill="url(#mm-bs-face)"
        />
        <path
          d="M 57.00 26.46 Q 61.00 24.58 61.00 29.00 L 61.00 50.50 Q 61.00 61.00 50.50 61.00 L 35.80 61.00 Q 33.00 61.00 33.00 58.20 L 33.00 51.58 Q 33.00 49.97 34.39 49.16 L 45.14 42.89 Q 47.89 41.29 45.95 38.77 L 44.07 36.33 Q 41.95 33.57 45.09 32.09 L 57.00 26.46 Z"
          fill="url(#mm-bs-lip)"
        />
        <path
          d="M 53.08 29.59 Q 59.85 26.39 59.85 33.88 L 59.85 50.50 Q 59.85 59.85 50.50 59.85 L 38.02 59.85 Q 34.15 59.85 34.15 55.98 L 34.15 54.08 Q 34.15 50.63 37.13 48.90 L 46.11 43.66 Q 49.59 41.63 47.13 38.42 L 46.19 37.21 Q 43.73 34.00 47.38 32.28 L 53.08 29.59 Z"
          fill="url(#mm-bs-face)"
        />
        {/* Upper-right primary dual-polarity keystone (Porcelain in Basalt, Obsidian in Limestone) */}
        <path
          d="M 35.94 5.22 Q 36.41 3.00 38.68 3.00 L 52.87 3.00 Q 61.00 3.00 61.00 11.13 L 61.00 20.59 Q 61.00 22.37 59.40 23.12 L 42.71 31.01 Q 40.69 31.96 39.31 30.21 L 33.29 22.58 Q 32.48 21.55 32.75 20.26 L 35.94 5.22 Z"
          fill="url(#mm-bp-lip)"
        />
        <path
          d="M 36.33 8.90 Q 37.34 4.15 42.20 4.15 L 52.51 4.15 Q 59.85 4.15 59.85 11.49 L 59.85 17.84 Q 59.85 21.64 56.41 23.26 L 45.34 28.49 Q 41.03 30.53 38.07 26.78 L 35.46 23.47 Q 33.71 21.26 34.30 18.51 L 36.33 8.90 Z"
          fill="url(#mm-bp-face)"
        />
      </svg>
    </span>
  );
}

export function ShowcaseApp() {
  const reducedMotion = useReducedMotionPreference();
  const [stone, setStone] = useState<MasonStoneFinish>('basalt');
  const [stage, setStage] = useState<'select' | 'gallery'>('select');
  const [Gallery, setGallery] = useState<GalleryComponent | null>(null);
  const [galleryLoadFailed, setGalleryLoadFailed] = useState(false);
  const { play } = useStoneAudio(false);

  const loadGallery = useCallback(() => {
    setGalleryLoadFailed(false);
    void import('./ComponentGrid').then(
      ({ ComponentGrid }) => setGallery(() => ComponentGrid),
      () => setGalleryLoadFailed(true),
    );
  }, []);

  useEffect(() => {
    if (!window.requestIdleCallback) return;
    const idle = window.requestIdleCallback(loadGallery, { timeout: 1200 });
    return () => window.cancelIdleCallback(idle);
  }, [loadGallery]);

  const syncGlobalStone = useCallback((next: MasonStoneFinish) => {
    if (!isLightStoneFinish(next)) {
      setMasonStoneFinish(next as MasonStoneTheme);
    }
  }, []);

  useEffect(() => {
    syncGlobalStone(stone);
  }, [stone, syncGlobalStone]);

  const handleSelectStone = useCallback(
    (next: MasonStoneFinish) => {
      play('tap');
      setStone(next);
    },
    [play],
  );

  const handleConfirmMaterial = useCallback(
    (chosen: MasonStoneFinish) => {
      play('commit');
      setStone(chosen);
      syncGlobalStone(chosen);
      if (!Gallery) loadGallery();
      setStage('gallery');
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [Gallery, loadGallery, play, reducedMotion, syncGlobalStone],
  );

  const handleReturnToSelect = useCallback(() => {
    setStage('select');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const docked = stage === 'gallery';

  return (
    <MotionConfig reducedMotion="user">
    <div className={`ms-app ${docked ? 'is-gallery' : 'is-select'}`.trim()}>
      {/* Quiet Architectural Top Bar */}
      <header className="ms-topbar">
        <button
          type="button"
          className="ms-brand"
          onClick={handleReturnToSelect}
          aria-label="Mason UI 首页"
        >
          <MasonMark />
          <span className="ms-brand-text">
            <strong>Mason UI</strong>
            <span>石匠设计系统</span>
          </span>
        </button>

        <div className="ms-topbar-actions">
          <AnimatePresence initial={false}>
            {docked && (
              <motion.div
                key="reselect-btn"
                initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <Button size="sm" variant="outline" onPress={handleReturnToSelect}>
                  <Layers size={13} aria-hidden="true" />
                  全屏选材
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Continuous Stage: Full-Bleed Swiper → Glides Up → Component Specimen Grid */}
      <main className="ms-stage">
        <AnimatePresence mode="popLayout" initial={false}>
          {!docked && (
            <motion.div
              key="hero-heading"
              className="ms-hero-head"
              initial={reducedMotion ? false : { opacity: 0, transform: 'translate3d(0px, 12px, 0px)' }}
              animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      transform: 'translate3d(0px, -22px, 0px)',
                    }
              }
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1>一黑一白，精雕石材界面</h1>
              <p>左右滑动在哑光黑石与温润白石之间切换，选定后展开全部交互组件</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Persistent Full-Bleed Swiper Band (Slides Up Smoothly on Confirm) */}
        <motion.section
          layout={reducedMotion ? false : 'position'}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className={`ms-swiper-band ${docked ? 'is-docked' : 'is-hero'}`.trim()}
          aria-label="材质选择轮播"
        >
          <StoneSwiper
            activeStone={stone}
            docked={docked}
            onActiveChange={handleSelectStone}
            onConfirm={handleConfirmMaterial}
          />
        </motion.section>

        <AnimatePresence mode="popLayout" initial={false}>
          {!docked && (
            <motion.div
              key="hero-hint"
              className="ms-hero-hint"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translate3d(0px, -12px, 0px)' }
              }
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <span>拖动、滚轮横滑或按 ← → 切换 · 点击中央石板或按 Enter 进入</span>
              <button
                type="button"
                className="ms-quick-enter"
                onClick={() => handleConfirmMaterial(stone)}
              >
                直接进入组件库
                <ArrowUpRight size={13} aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* N-Cell Architectural Component Specimen Grid */}
        <AnimatePresence>
          {docked && (
            <motion.div
              key="component-gallery"
              className="ms-gallery-wrap"
              initial={reducedMotion ? false : { opacity: 0, transform: 'translate3d(0px, 28px, 0px)' }}
              animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0px)' }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translate3d(0px, 20px, 0px)' }}
              transition={{ duration: 0.38, delay: reducedMotion ? 0 : 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              {Gallery ? <Gallery stone={stone} /> : (
                <div className="ms-gallery-loading">
                  {galleryLoadFailed
                    ? <Button size="sm" onPress={loadGallery}>重新载入组件</Button>
                    : <Spinner label="正在载入组件" />}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
    </MotionConfig>
  );
}
