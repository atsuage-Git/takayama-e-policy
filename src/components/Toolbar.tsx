import React, { useState } from 'react';
import { ReaderSettings, ViewMode } from '../types';
import {
  Upload,
  Settings,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Play,
  Pause,
  BookOpen,
  Book
} from 'lucide-react';

interface ToolbarProps {
  totalPages: number;
  currentIndex: number;
  onJumpToPage: (pageIndex: number) => void;
  settings: ReaderSettings;
  onUpdateSettings: (newSettings: ReaderSettings) => void;
  isAutoPlaying: boolean;
  onToggleAutoPlay: () => void;
  onOpenUpload: () => void;
  onOpenSettings: () => void;
  isSpread: boolean;
  isMobile: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  totalPages,
  currentIndex,
  onJumpToPage,
  settings,
  onUpdateSettings,
  isAutoPlaying,
  onToggleAutoPlay,
  onOpenUpload,
  onOpenSettings,
  isSpread,
  isMobile
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditingPage, setIsEditingPage] = useState(false);
  const [pageInputVal, setPageInputVal] = useState('');

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseInt(pageInputVal, 10);
    if (!isNaN(target) && target >= 1 && target <= totalPages) {
      onJumpToPage(target - 1);
    }
    setIsEditingPage(false);
  };

  // Determine label for current page
  let pageDisplay = `${String(currentIndex + 1).padStart(2, '0')}`;
  if (isSpread && currentIndex > 0 && currentIndex + 1 < totalPages) {
    if (settings.direction === 'rtl') {
      pageDisplay = `${String(currentIndex + 2).padStart(2, '0')}-${String(currentIndex + 1).padStart(2, '0')}`;
    } else {
      pageDisplay = `${String(currentIndex + 1).padStart(2, '0')}-${String(currentIndex + 2).padStart(2, '0')}`;
    }
  } else if (isSpread && currentIndex === 0) {
    pageDisplay = `01 (COVER)`;
  }

  const navBg =
    settings.theme === 'dark'
      ? 'bg-[#141414]/95 border-[#2A2A2A] text-[#F0F0F0]'
      : settings.theme === 'sepia'
      ? 'bg-[#F5EFE6]/95 border-[#E2D5C3] text-[#2B2319]'
      : settings.theme === 'kraft'
      ? 'bg-[#EBDDCB]/95 border-[#D4C3AC] text-[#332516]'
      : 'bg-[#FAF9F6]/95 border-[#1A1A1A]/10 text-[#1A1A1A]';

  const btnBorder =
    settings.theme === 'dark'
      ? 'border-white/15 hover:bg-white hover:text-black'
      : 'border-[#1A1A1A]/15 hover:bg-[#1A1A1A] hover:text-white';

  return (
    <header
      id="flipbook-toolbar"
      className={`fixed top-0 inset-x-0 z-40 h-16 sm:h-20 px-4 sm:px-8 md:px-12 flex items-center justify-between border-b backdrop-blur-md transition-colors duration-300 ${navBg}`}
    >
      {/* Left: Artistic Folio Brand */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col">
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] opacity-60 font-sans-clean font-semibold">
            Collection No. {String(currentIndex + 1).padStart(2, '0')}
          </span>
          <span className="text-base sm:text-lg md:text-xl font-bold tracking-tight font-editorial-title">
            DIGITAL ANTHOLOGY
          </span>
        </div>
      </div>

      {/* Center: Page Counter & Rapid Flip Auto-Feed */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Asynchronous Feed Indicator */}
        <div className="hidden lg:flex flex-col items-end pr-2">
          <span className="text-[9px] uppercase tracking-[0.25em] opacity-50 font-sans-clean">
            Asynchronous Feed
          </span>
          <span className="text-[11px] font-sans-clean font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            PRELOAD_READY
          </span>
        </div>

        {/* Page Jump / Folio */}
        <div className="flex items-center">
          {isEditingPage ? (
            <form onSubmit={handlePageInputSubmit} className="flex items-center">
              <input
                type="number"
                min="1"
                max={totalPages}
                value={pageInputVal}
                onChange={(e) => setPageInputVal(e.target.value)}
                onBlur={() => setIsEditingPage(false)}
                autoFocus
                className="w-16 h-8 text-center text-xs font-sans-clean font-bold bg-white dark:bg-neutral-800 rounded-sm border border-[#1A1A1A] dark:border-white focus:outline-hidden"
                placeholder="頁"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setPageInputVal(`${currentIndex + 1}`);
                setIsEditingPage(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#1A1A1A]/10 dark:border-white/10 hover:border-[#1A1A1A]/30 transition cursor-pointer text-xs font-sans-clean font-medium"
              title="クリックしてページ指定"
            >
              <span className="font-bold">{pageDisplay}</span>
              <span className="opacity-40 font-serif">/</span>
              <span className="opacity-60">{String(totalPages).padStart(2, '0')}</span>
            </button>
          )}
        </div>

        {/* Auto Flip button */}
        <button
          id="btn-toggle-auto-flip"
          type="button"
          onClick={onToggleAutoPlay}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-sans-clean font-medium transition cursor-pointer ${
            isAutoPlaying
              ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-black shadow-md'
              : 'border border-[#1A1A1A]/15 dark:border-white/15 hover:bg-[#1A1A1A]/5'
          }`}
          title={isAutoPlaying ? 'パラパラ自動めくり停止' : 'パラパラ自動送り (ペラペラ閲覧)'}
        >
          {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isAutoPlaying ? '停止' : '自動めくり'}</span>
        </button>
      </div>

      {/* Right: Circular Artistic Action Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Direction Switch */}
        <button
          id="btn-quick-toggle-direction"
          type="button"
          onClick={() =>
            onUpdateSettings({
              ...settings,
              direction: settings.direction === 'ltr' ? 'rtl' : 'ltr'
            })
          }
          className="h-9 px-2.5 rounded-full border border-[#1A1A1A]/15 dark:border-white/15 hover:border-[#1A1A1A] text-[10px] font-sans-clean font-bold tracking-wider uppercase transition flex items-center cursor-pointer"
          title={`現在: ${settings.direction === 'rtl' ? '右開き (マンガ)' : '左開き (一般書籍)'}`}
        >
          {settings.direction === 'rtl' ? 'RTL' : 'LTR'}
        </button>

        {/* View Mode (Spread vs Single) */}
        {!isMobile && (
          <button
            id="btn-toggle-spread-mode"
            type="button"
            onClick={() => {
              const nextMode: ViewMode = settings.viewMode === 'spread' ? 'single' : 'spread';
              onUpdateSettings({ ...settings, viewMode: nextMode });
            }}
            className={`w-9 h-9 border rounded-full flex items-center justify-center transition-colors cursor-pointer ${btnBorder}`}
            title={isSpread ? '単ページ表示に切替' : '見開き2ページ表示に切替'}
          >
            {isSpread ? <BookOpen className="w-4 h-4" /> : <Book className="w-4 h-4" />}
          </button>
        )}

        {/* Sound toggle */}
        <button
          id="btn-quick-toggle-sound"
          type="button"
          onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
          className={`w-9 h-9 border rounded-full flex items-center justify-center transition-colors cursor-pointer ${btnBorder}`}
          title={settings.soundEnabled ? 'めくり音: ON' : 'めくり音: OFF'}
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4 opacity-40" />
          )}
        </button>

        {/* Upload / Manager */}
        <button
          id="btn-open-upload-modal"
          type="button"
          onClick={onOpenUpload}
          className="h-9 px-3.5 rounded-full bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] hover:opacity-90 text-xs font-sans-clean font-semibold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          title="画像を追加・管理"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">画像追加</span>
        </button>

        {/* Settings */}
        <button
          id="btn-open-settings-modal"
          type="button"
          onClick={onOpenSettings}
          className={`w-9 h-9 border rounded-full flex items-center justify-center transition-colors cursor-pointer ${btnBorder}`}
          title="設定"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Fullscreen */}
        <button
          id="btn-toggle-fullscreen"
          type="button"
          onClick={toggleFullscreen}
          className={`w-9 h-9 border rounded-full items-center justify-center transition-colors cursor-pointer hidden md:flex ${btnBorder}`}
          title="全画面表示"
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};

