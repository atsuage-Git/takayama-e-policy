import React, { useEffect, useRef, useState } from 'react';
import { PageItem, ThemeMode } from '../types';
import { imagePreloader } from '../utils/preloader';
import { ChevronUp, ChevronDown, CheckCircle2, Sliders } from 'lucide-react';

interface ThumbnailDrawerProps {
  pages: PageItem[];
  currentIndex: number;
  onSelectPage: (index: number) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  theme: ThemeMode;
  isSpread: boolean;
}

export const ThumbnailDrawer: React.FC<ThumbnailDrawerProps> = ({
  pages,
  currentIndex,
  onSelectPage,
  isOpen,
  onToggleOpen,
  theme,
  isSpread
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [thumbnails, setThumbnails] = useState<{ [id: string]: string }>({});

  // Generate lightweight thumbnails asynchronously
  useEffect(() => {
    let isCancelled = false;

    pages.forEach((page) => {
      if (!thumbnails[page.id]) {
        imagePreloader.generateThumbnail(page.url, 140, 200).then((thumb) => {
          if (!isCancelled) {
            setThumbnails((prev) => ({ ...prev, [page.id]: thumb }));
          }
        });
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [pages]);

  // Keep active thumbnail visible in center
  useEffect(() => {
    if (isOpen && scrollContainerRef.current) {
      const activeEl = scrollContainerRef.current.querySelector(
        `[data-thumb-index="${currentIndex}"]`
      ) as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [currentIndex, isOpen]);

  const activeBg =
    theme === 'dark'
      ? 'bg-[#141414]/95 border-[#2A2A2A] text-[#F0F0F0]'
      : theme === 'sepia'
      ? 'bg-[#F5EFE6]/95 border-[#E2D5C3] text-[#2B2319]'
      : theme === 'kraft'
      ? 'bg-[#EBDDCB]/95 border-[#D4C3AC] text-[#332516]'
      : 'bg-white/95 border-[#1A1A1A]/10 text-[#1A1A1A]';

  const progressPct = pages.length > 0 ? (((currentIndex + 1) / pages.length) * 100).toFixed(1) : '0';

  return (
    <div
      id="thumbnail-drawer"
      className={`fixed bottom-0 left-0 right-0 z-40 transition-all duration-300 backdrop-blur-md border-t ${activeBg} ${
        isOpen ? 'translate-y-0 shadow-2xl' : 'translate-y-[calc(100%-54px)]'
      }`}
    >
      {/* Editorial Footer Strip / Scrubber Tab */}
      <div
        className="flex items-center justify-between px-4 sm:px-8 md:px-12 h-14 border-b border-[#1A1A1A]/5 select-none cursor-pointer"
        onClick={onToggleOpen}
      >
        {/* Left Progress Bar Section */}
        <div className="flex-1 max-w-sm mr-4 flex flex-col gap-1.5" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-between text-[9px] sm:text-[10px] uppercase tracking-widest font-sans-clean font-bold opacity-70">
            <span>
              {String(currentIndex + 1).padStart(2, '0')} OF {String(pages.length).padStart(2, '0')} PAGES
            </span>
            <span>{progressPct}% INDEXED</span>
          </div>
          <div className="w-full h-[3px] bg-[#1A1A1A]/10 dark:bg-white/10 relative rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-[#1A1A1A] dark:bg-white transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Center: Minimalist Square Quick Jump Chips */}
        <div
          className="hidden md:flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {pages.slice(0, 8).map((p, idx) => {
            const isActive = idx === currentIndex || (isSpread && currentIndex > 0 && idx === currentIndex + 1);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPage(idx)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-sm text-[10px] font-sans-clean font-bold transition-all cursor-pointer flex items-center justify-center ${
                  isActive
                    ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] shadow-xs'
                    : 'bg-[#1A1A1A]/5 dark:bg-white/5 hover:bg-[#1A1A1A]/15 text-[#1A1A1A] dark:text-white'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            );
          })}
          {pages.length > 8 && (
            <span className="text-[10px] font-bold opacity-40 font-sans-clean px-1">...</span>
          )}
        </div>

        {/* Right Toggle Button */}
        <button
          id="btn-toggle-thumbnail-drawer"
          type="button"
          className="p-1.5 rounded-full border border-[#1A1A1A]/15 dark:border-white/15 hover:bg-[#1A1A1A]/5 text-xs flex items-center gap-1 font-sans-clean font-medium transition cursor-pointer"
        >
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          <span className="hidden xs:inline text-[11px] uppercase tracking-wider">{isOpen ? 'Close Drawer' : 'Visual Index'}</span>
        </button>
      </div>

      {/* Expanded Horizontal Thumbnail Carousel */}
      <div
        ref={scrollContainerRef}
        className="flex items-center gap-4 p-4 sm:p-6 overflow-x-auto no-scrollbar scroll-smooth h-44"
      >
        {pages.map((page, idx) => {
          const isActive =
            idx === currentIndex || (isSpread && currentIndex > 0 && idx === currentIndex + 1);

          return (
            <button
              id={`thumb-item-${idx}`}
              key={page.id}
              data-thumb-index={idx}
              type="button"
              onClick={() => onSelectPage(idx)}
              className={`group relative flex-shrink-0 w-24 h-32 rounded-sm overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col bg-white dark:bg-neutral-800 ${
                isActive
                  ? 'border-[#1A1A1A] dark:border-white shadow-xl scale-105 ring-1 ring-[#1A1A1A]'
                  : 'border-[#1A1A1A]/10 hover:border-[#1A1A1A]/40 opacity-70 hover:opacity-100'
              }`}
            >
              {/* Thumbnail Image */}
              <img
                src={thumbnails[page.id] || page.url}
                alt={page.name}
                className="w-full h-full object-cover pointer-events-none"
                loading="lazy"
                decoding="async"
              />

              {/* Number Folio Badge */}
              <div className="absolute bottom-0 inset-x-0 bg-[#1A1A1A]/90 text-white text-[9px] font-sans-clean font-bold tracking-wider text-center py-1 flex items-center justify-center gap-1">
                <span>FOLIO {String(idx + 1).padStart(2, '0')}</span>
                {page.loaded && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400 opacity-90" />}
              </div>

              {/* Filename tooltip */}
              <div className="absolute top-1 left-1 right-1 truncate text-[8px] bg-white/95 dark:bg-black/95 text-[#1A1A1A] dark:text-white px-1 py-0.5 rounded-xs opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                {page.name}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

