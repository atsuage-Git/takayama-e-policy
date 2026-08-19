import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PageItem, ReaderSettings } from './types';
import { SAMPLE_PAGES } from './utils/sampleData';
import { sortPagesByLeadingNumber } from './utils/sorting';
import { imagePreloader } from './utils/preloader';
import { pageAudio } from './utils/audio';
import { FlipBook } from './components/FlipBook';
import { Toolbar } from './components/Toolbar';
import { ThumbnailDrawer } from './components/ThumbnailDrawer';
import { UploadModal } from './components/UploadModal';
import { SettingsModal } from './components/SettingsModal';

const DEFAULT_SETTINGS: ReaderSettings = {
  viewMode: 'auto',
  direction: 'ltr',
  flipStyle: 'curl',
  theme: 'light',
  soundEnabled: true,
  soundVolume: 0.6,
  autoFlipInterval: 1200,
  showPageNumbers: true,
  fitMode: 'contain',
  shadowsEnabled: true
};

export default function App() {
  const [pages, setPages] = useState<PageItem[]>(() => sortPagesByLeadingNumber(SAMPLE_PAGES));
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_SETTINGS);
  
  // UI Panels
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  // Responsive mobile detector
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Preload all pages in background on initial mount or when pages update
  useEffect(() => {
    imagePreloader.preloadAll(pages);
  }, [pages]);

  // Is spread view active
  const isSpread =
    !isMobile &&
    (settings.viewMode === 'spread' || (settings.viewMode === 'auto' && !isMobile));

  // Auto-flip continuous loop (ペラペラ自動送り)
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const turnNextPage = useCallback(() => {
    setCurrentIndex((prev) => {
      const step = isSpread ? (prev === 0 ? 1 : 2) : 1;
      const next = prev + step;
      if (next >= pages.length) {
        // Reached end, loop back to start or pause
        return 0;
      }
      return next;
    });

    if (settings.soundEnabled) {
      pageAudio.playRapidFlutter(settings.soundVolume);
    }
  }, [isSpread, pages.length, settings.soundEnabled, settings.soundVolume]);

  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayTimerRef.current = setInterval(turnNextPage, settings.autoFlipInterval);
    } else {
      if (autoPlayTimerRef.current) {
        clearInterval(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
    }

    return () => {
      if (autoPlayTimerRef.current) {
        clearInterval(autoPlayTimerRef.current);
      }
    };
  }, [isAutoPlaying, settings.autoFlipInterval, turnNextPage]);

  // Handle page update from upload
  const handleUpdatePages = (newPages: PageItem[]) => {
    const sorted = sortPagesByLeadingNumber(newPages);
    setPages(sorted);
    setCurrentIndex(0);
    setIsAutoPlaying(false);
  };

  // Background ambiance theme styling
  const themeBgClasses =
    settings.theme === 'dark'
      ? 'bg-[#121212] text-neutral-100'
      : settings.theme === 'sepia'
      ? 'bg-[#F2ECE1] text-[#2C241B]'
      : settings.theme === 'kraft'
      ? 'bg-[#E5D7C5] text-[#342718]'
      : 'bg-[#FAF9F6] text-[#1A1A1A]';

  return (
    <div
      id="flipbook-app-root"
      className={`relative w-full h-screen h-[100dvh] flex flex-col overflow-hidden select-none transition-colors duration-300 ${themeBgClasses}`}
    >
      {/* Top Floating Toolbar */}
      <Toolbar
        totalPages={pages.length}
        currentIndex={currentIndex}
        onJumpToPage={(idx) => {
          setCurrentIndex(idx);
          setIsAutoPlaying(false);
        }}
        settings={settings}
        onUpdateSettings={setSettings}
        isAutoPlaying={isAutoPlaying}
        onToggleAutoPlay={() => setIsAutoPlaying(!isAutoPlaying)}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isSpread={isSpread}
        isMobile={isMobile}
      />

      {/* Main FlipBook Interactive Stage */}
      <main className="flex-1 w-full h-full pt-14 pb-12 flex items-center justify-center relative overflow-hidden">
        <FlipBook
          pages={pages}
          currentIndex={currentIndex}
          onPageChange={(newIdx) => {
            setCurrentIndex(newIdx);
          }}
          settings={settings}
          isMobile={isMobile}
        />
      </main>

      {/* Bottom Thumbnail Scrubber & Drawer */}
      <ThumbnailDrawer
        pages={pages}
        currentIndex={currentIndex}
        onSelectPage={(idx) => {
          setCurrentIndex(idx);
          setIsAutoPlaying(false);
        }}
        isOpen={isDrawerOpen}
        onToggleOpen={() => setIsDrawerOpen(!isDrawerOpen)}
        theme={settings.theme}
        isSpread={isSpread}
      />

      {/* Upload & Image Ordering Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        pages={pages}
        onUpdatePages={handleUpdatePages}
      />

      {/* Reader Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
      />
    </div>
  );
}
