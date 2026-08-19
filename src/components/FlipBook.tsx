import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { PageItem, ReaderSettings } from '../types';
import { PageRenderer } from './PageRenderer';
import { pageAudio } from '../utils/audio';
import { imagePreloader } from '../utils/preloader';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';

interface FlipBookProps {
  pages: PageItem[];
  currentIndex: number;
  onPageChange: (newIndex: number) => void;
  settings: ReaderSettings;
  isMobile: boolean;
}

export const FlipBook: React.FC<FlipBookProps> = ({
  pages,
  currentIndex,
  onPageChange,
  settings,
  isMobile
}) => {
  // View mode resolution
  const isSpread = !isMobile && (settings.viewMode === 'spread' || (settings.viewMode === 'auto' && !isMobile));
  
  // Animation direction tracker
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [isFlipping, setIsFlipping] = useState(false);

  // Zoom & Pan state
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Preload adjacent pages whenever currentIndex or pages change
  useEffect(() => {
    if (pages.length > 0) {
      imagePreloader.preloadAdjacentPages(pages, currentIndex, 5);
    }
  }, [currentIndex, pages]);

  // Turn page helpers
  const canGoNext = isSpread
    ? currentIndex + 2 < pages.length || (currentIndex === 0 && pages.length > 1)
    : currentIndex < pages.length - 1;

  const canGoPrev = currentIndex > 0;

  const handleNext = useCallback(() => {
    if (isFlipping) return;
    const step = isSpread ? (currentIndex === 0 ? 1 : 2) : 1;
    const nextIdx = Math.min(pages.length - 1, currentIndex + step);
    if (nextIdx !== currentIndex) {
      setFlipDirection('next');
      setIsFlipping(true);
      if (settings.soundEnabled) {
        pageAudio.playPageFlip(settings.soundVolume, 1.1);
      }
      onPageChange(nextIdx);
      setTimeout(() => setIsFlipping(false), 450);
    }
  }, [currentIndex, isFlipping, isSpread, onPageChange, pages.length, settings.soundEnabled, settings.soundVolume]);

  const handlePrev = useCallback(() => {
    if (isFlipping) return;
    const step = isSpread ? (currentIndex === 1 ? 1 : 2) : 1;
    const prevIdx = Math.max(0, currentIndex - step);
    if (prevIdx !== currentIndex) {
      setFlipDirection('prev');
      setIsFlipping(true);
      if (settings.soundEnabled) {
        pageAudio.playPageFlip(settings.soundVolume, 1.1);
      }
      onPageChange(prevIdx);
      setTimeout(() => setIsFlipping(false), 450);
    }
  }, [currentIndex, isFlipping, isSpread, onPageChange, settings.soundEnabled, settings.soundVolume]);

  // Reading direction aware navigation (LTR vs RTL)
  const navigateForward = settings.direction === 'rtl' ? handlePrev : handleNext;
  const navigateBackward = settings.direction === 'rtl' ? handleNext : handlePrev;

  // Touch Swipe Gesture Handling
  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (zoomLevel > 1) return; // ignore swipe when zoomed in

    const swipeThreshold = 40;
    const velocityThreshold = 300;

    if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      // Swiped Left
      if (settings.direction === 'rtl') {
        handlePrev();
      } else {
        handleNext();
      }
    } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      // Swiped Right
      if (settings.direction === 'rtl') {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ' || e.key === 'l' || e.key === 'd') {
        e.preventDefault();
        navigateForward();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === 'h' || e.key === 'a') {
        e.preventDefault();
        navigateBackward();
      } else if (e.key === 'Home') {
        e.preventDefault();
        onPageChange(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        onPageChange(pages.length - 1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoomLevel((z) => Math.min(2.5, z + 0.25));
      } else if (e.key === '-') {
        e.preventDefault();
        setZoomLevel((z) => Math.max(1, z - 0.25));
      } else if (e.key === '0') {
        e.preventDefault();
        setZoomLevel(1);
        setPanOffset({ x: 0, y: 0 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateForward, navigateBackward, onPageChange, pages.length]);

  // Reset zoom on page change
  useEffect(() => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  }, [currentIndex]);

  // Pages to render for current view
  let leftPage: PageItem | null = null;
  let rightPage: PageItem | null = null;
  let singlePage: PageItem | null = null;

  if (isSpread) {
    if (currentIndex === 0) {
      // Cover page alone on right side (or left for RTL)
      if (settings.direction === 'rtl') {
        leftPage = pages[0] || null;
        rightPage = null;
      } else {
        leftPage = null;
        rightPage = pages[0] || null;
      }
    } else {
      if (settings.direction === 'rtl') {
        // Japanese manga spread: right page is lower index, left page is higher index
        rightPage = pages[currentIndex] || null;
        leftPage = pages[currentIndex + 1] || null;
      } else {
        // Western spread: left page is lower index, right page is higher index
        leftPage = pages[currentIndex] || null;
        rightPage = pages[currentIndex + 1] || null;
      }
    }
  } else {
    singlePage = pages[currentIndex] || null;
  }

  // Animation variants
  const slideVariants = {
    initial: (dir: 'next' | 'prev') => ({
      opacity: 0,
      x: dir === 'next' ? (settings.direction === 'rtl' ? -80 : 80) : settings.direction === 'rtl' ? 80 : -80,
      scale: 0.98
    }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
    },
    exit: (dir: 'next' | 'prev') => ({
      opacity: 0,
      x: dir === 'next' ? (settings.direction === 'rtl' ? 80 : -80) : settings.direction === 'rtl' ? -80 : 80,
      scale: 0.98,
      transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
    })
  };

  const curlVariants = {
    initial: (dir: 'next' | 'prev') => ({
      opacity: 0.8,
      rotateY: dir === 'next' ? (settings.direction === 'rtl' ? 35 : -35) : settings.direction === 'rtl' ? -35 : 35,
      transformOrigin: dir === 'next' ? 'left center' : 'right center'
    }),
    animate: {
      opacity: 1,
      rotateY: 0,
      transition: { duration: 0.45, ease: [0.25, 1, 0.5, 1] }
    },
    exit: (dir: 'next' | 'prev') => ({
      opacity: 0.2,
      rotateY: dir === 'next' ? (settings.direction === 'rtl' ? -45 : 45) : settings.direction === 'rtl' ? 45 : -45,
      transformOrigin: dir === 'next' ? 'right center' : 'left center',
      transition: { duration: 0.35, ease: [0.25, 1, 0.5, 1] }
    })
  };

  const selectedVariants = settings.flipStyle === 'slide' ? slideVariants : curlVariants;

  return (
    <div
      ref={containerRef}
      id="flipbook-viewport"
      className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden select-none"
    >
      {/* Zoom Controls Overlay (Floating Top-Right of reader area) */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#1A1A1A]/15 dark:border-white/15 shadow-md text-[#1A1A1A] dark:text-neutral-100 text-xs font-sans-clean">
        <button
          id="btn-zoom-out"
          type="button"
          onClick={() => {
            setZoomLevel((z) => Math.max(1, +(z - 0.25).toFixed(2)));
            if (zoomLevel <= 1.25) setPanOffset({ x: 0, y: 0 });
          }}
          disabled={zoomLevel <= 1}
          className="p-1 rounded-full hover:bg-[#1A1A1A]/10 dark:hover:bg-white/20 disabled:opacity-25 transition cursor-pointer"
          title="縮小 (-)"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="w-10 text-center font-mono text-[11px] font-bold">{Math.round(zoomLevel * 100)}%</span>
        <button
          id="btn-zoom-in"
          type="button"
          onClick={() => setZoomLevel((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
          disabled={zoomLevel >= 2.5}
          className="p-1 rounded-full hover:bg-[#1A1A1A]/10 dark:hover:bg-white/20 disabled:opacity-25 transition cursor-pointer"
          title="拡大 (+)"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        {zoomLevel > 1 && (
          <button
            id="btn-zoom-reset"
            type="button"
            onClick={() => {
              setZoomLevel(1);
              setPanOffset({ x: 0, y: 0 });
            }}
            className="p-1 rounded-full hover:bg-[#1A1A1A]/10 text-neutral-600 dark:text-neutral-300 transition cursor-pointer ml-1"
            title="リセット (0)"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Main Interactive Stage Container */}
      <motion.div
        className="w-full h-full flex items-center justify-center p-2 sm:p-6 md:p-8 lg:p-12 perspective-2000"
        drag={zoomLevel > 1}
        dragConstraints={containerRef}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        animate={{
          scale: zoomLevel,
          x: panOffset.x,
          y: panOffset.y
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        <AnimatePresence mode="wait" custom={flipDirection}>
          {isSpread ? (
            /* 2-PAGE SPREAD VIEW (見開き2ページ) */
            <motion.div
              key={`spread-${currentIndex}-${settings.direction}`}
              custom={flipDirection}
              variants={selectedVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative flex items-center justify-center max-w-[1240px] w-full max-h-[85vh] h-[780px] aspect-[1.42/1] rounded-sm bg-white artistic-book-shadow border border-[#1A1A1A]/10 overflow-hidden preserve-3d"
            >
              {/* Left Page Box */}
              <div
                id="book-left-page"
                onClick={() => {
                  if (zoomLevel === 1) {
                    settings.direction === 'rtl' ? handleNext() : handlePrev();
                  }
                }}
                className={`relative w-1/2 h-full bg-[#FDFDFD] flex items-center justify-center overflow-hidden border-r border-[#1A1A1A]/10 ${
                  settings.shadowsEnabled ? 'artistic-page-stack-left' : ''
                } cursor-pointer group`}
              >
                <PageRenderer
                  page={leftPage}
                  pageNumber={
                    settings.direction === 'rtl'
                      ? currentIndex + 1 < pages.length
                        ? currentIndex + 2
                        : undefined
                      : currentIndex > 0
                      ? currentIndex
                      : undefined
                  }
                  position="left"
                  theme={settings.theme}
                  shadowsEnabled={settings.shadowsEnabled}
                />
                {/* Left Hover Flip Cue */}
                {zoomLevel === 1 && (
                  <div className="absolute inset-y-0 left-0 w-16 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-black/10 to-transparent pointer-events-none flex items-center pl-3">
                    <ChevronLeft className="w-5 h-5 text-[#1A1A1A] drop-shadow-xs" />
                  </div>
                )}
              </div>

              {/* Book Spine Center Seam */}
              {settings.shadowsEnabled && (
                <div className="w-[2px] h-full bg-gradient-to-r from-black/5 via-black/15 to-black/5 z-20 pointer-events-none" />
              )}

              {/* Right Page Box */}
              <div
                id="book-right-page"
                onClick={() => {
                  if (zoomLevel === 1) {
                    settings.direction === 'rtl' ? handlePrev() : handleNext();
                  }
                }}
                className={`relative w-1/2 h-full bg-[#FDFDFD] flex items-center justify-center overflow-hidden border-l border-[#1A1A1A]/10 ${
                  settings.shadowsEnabled ? 'artistic-page-stack-right' : ''
                } cursor-pointer group`}
              >
                <PageRenderer
                  page={rightPage}
                  pageNumber={
                    settings.direction === 'rtl'
                      ? currentIndex + 1
                      : currentIndex === 0
                      ? 1
                      : currentIndex + 1 <= pages.length
                      ? currentIndex + 1
                      : undefined
                  }
                  position="right"
                  theme={settings.theme}
                  shadowsEnabled={settings.shadowsEnabled}
                />
                {/* Right Hover Flip Cue */}
                {zoomLevel === 1 && (
                  <div className="absolute inset-y-0 right-0 w-16 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-l from-black/10 to-transparent pointer-events-none flex items-center justify-end pr-3">
                    <ChevronRight className="w-5 h-5 text-[#1A1A1A] drop-shadow-xs" />
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* SINGLE PAGE VIEW (単ページ閲覧) */
            <motion.div
              key={`single-${currentIndex}-${settings.direction}`}
              custom={flipDirection}
              variants={selectedVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative flex items-center justify-center max-w-[620px] w-full max-h-[85vh] h-[780px] aspect-[1/1.42] rounded-sm bg-white artistic-book-shadow border border-[#1A1A1A]/10 overflow-hidden preserve-3d"
            >
              <PageRenderer
                page={singlePage}
                pageNumber={currentIndex + 1}
                position="single"
                theme={settings.theme}
                shadowsEnabled={settings.shadowsEnabled}
              />

              {/* Left Half Click Zone */}
              <button
                id="btn-click-left-zone"
                type="button"
                aria-label="Previous Page"
                onClick={() => {
                  if (zoomLevel === 1) {
                    settings.direction === 'rtl' ? handleNext() : handlePrev();
                  }
                }}
                className="absolute inset-y-0 left-0 w-1/3 opacity-0 active:opacity-10 hover:opacity-5 bg-black transition cursor-pointer z-20 flex items-center pl-3"
              >
                <ChevronLeft className="w-8 h-8 text-[#1A1A1A] drop-shadow-xs" />
              </button>

              {/* Right Half Click Zone */}
              <button
                id="btn-click-right-zone"
                type="button"
                aria-label="Next Page"
                onClick={() => {
                  if (zoomLevel === 1) {
                    settings.direction === 'rtl' ? handlePrev() : handleNext();
                  }
                }}
                className="absolute inset-y-0 right-0 w-1/3 opacity-0 active:opacity-10 hover:opacity-5 bg-black transition cursor-pointer z-20 flex items-center justify-end pr-3"
              >
                <ChevronRight className="w-8 h-8 text-[#1A1A1A] drop-shadow-xs" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Large Artistic Circular Navigation Arrows */}
      <button
        id="btn-nav-prev"
        type="button"
        onClick={navigateBackward}
        disabled={!canGoPrev && settings.direction !== 'rtl'}
        aria-label="前のページ"
        className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 sm:w-14 sm:h-14 border border-[#1A1A1A]/15 dark:border-white/15 rounded-full flex items-center justify-center bg-[#FAF9F6]/80 dark:bg-neutral-900/80 backdrop-blur-md text-[#1A1A1A] dark:text-white hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-black transition-all active:scale-95 disabled:opacity-20 disabled:pointer-events-none cursor-pointer shadow-lg"
        title="前のページ (← / A)"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
      </button>

      <button
        id="btn-nav-next"
        type="button"
        onClick={navigateForward}
        disabled={!canGoNext && settings.direction !== 'rtl'}
        aria-label="次のページ"
        className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 sm:w-14 sm:h-14 border border-[#1A1A1A]/15 dark:border-white/15 rounded-full flex items-center justify-center bg-[#FAF9F6]/80 dark:bg-neutral-900/80 backdrop-blur-md text-[#1A1A1A] dark:text-white hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-black transition-all active:scale-95 disabled:opacity-20 disabled:pointer-events-none cursor-pointer shadow-lg"
        title="次のページ (→ / D / Space)"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5]" />
      </button>
    </div>
  );
};
