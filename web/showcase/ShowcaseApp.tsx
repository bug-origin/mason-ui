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
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M12 2.5V12M12 12L20.5 7.4M12 12L3.5 7.4"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="1.4"
        />
        <circle cx="12" cy="7.2" r="2.2" fill="#19B88A" />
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
