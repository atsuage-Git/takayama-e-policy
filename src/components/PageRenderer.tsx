import React, { useState, useEffect } from 'react';
import { PageItem, ThemeMode } from '../types';
import { imagePreloader } from '../utils/preloader';
import { ImageOff, Loader2 } from 'lucide-react';

interface PageRendererProps {
  page: PageItem | null;
  pageNumber?: number;
  position?: 'left' | 'right' | 'single';
  theme: ThemeMode;
  shadowsEnabled?: boolean;
  isFlipping?: boolean;
  className?: string;
  onImageClick?: () => void;
}

export const PageRenderer: React.FC<PageRendererProps> = ({
  page,
  pageNumber,
  position = 'single',
  theme,
  shadowsEnabled = true,
  className = '',
  onImageClick
}) => {
  const [isLoaded, setIsLoaded] = useState(() => Boolean(page?.loaded));
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!page) return;
    
    // If the page is already marked loaded or is a data url, mark loaded
    if (page.loaded) {
      setIsLoaded(true);
      return;
    }

    let isCancelled = false;
    imagePreloader
      .preloadImage(page.url)
      .then(() => {
        if (!isCancelled) {
          setIsLoaded(true);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          // Still let the img tag try to render
          setIsLoaded(true);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [page?.url, page?.loaded]);

  if (!page) {
    // Blank page for end of spread or cover back
    return (
      <div
        id={pageNumber ? `page-blank-${pageNumber}` : 'page-blank'}
        className={`w-full h-full flex items-center justify-center select-none ${
          theme === 'dark'
            ? 'bg-neutral-900 border-neutral-800 text-neutral-600'
            : theme === 'sepia'
            ? 'bg-[#f4ecd8] border-[#e2d5b8] text-[#8c7853]'
            : theme === 'kraft'
            ? 'bg-[#e6d7c3] border-[#cbbba6] text-[#7d6852]'
            : 'bg-[#FAF9F6] border-[#1A1A1A]/10 text-neutral-400'
        } ${className}`}
      >
        <div className="text-xs font-editorial-title tracking-widest opacity-40">END OF BOOK</div>
      </div>
    );
  }

  // Paper background colors depending on theme
  const paperBg =
    theme === 'dark'
      ? 'bg-neutral-900'
      : theme === 'sepia'
      ? 'bg-[#FAF6ED]'
      : theme === 'kraft'
      ? 'bg-[#F2E8DC]'
      : 'bg-white';

  return (
    <div
      id={`page-container-${page.id}`}
      onClick={onImageClick}
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-center items-center ${paperBg} ${className}`}
    >
      {/* Loading Skeleton */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-100 dark:bg-neutral-900 z-10 animate-pulse">
          <Loader2 className="w-8 h-8 text-neutral-400 animate-spin mb-2" />
          <span className="text-xs text-neutral-500 font-medium">画像を読み込み中...</span>
        </div>
      )}

      {/* Error Fallback */}
      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10 bg-red-50 dark:bg-red-950/30">
          <ImageOff className="w-10 h-10 text-red-400 mb-2" />
          <p className="text-xs text-red-600 font-medium">{page.name}</p>
          <p className="text-[10px] text-red-500 mt-1">画像の読み込みに失敗しました</p>
        </div>
      )}

      {/* Main Image */}
      <img
        src={page.url}
        alt={page.name}
        className={`w-full h-full object-contain transition-opacity duration-200 pointer-events-none block ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        loading="eager"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />

      {/* Book Spine Shading & Realistic Curvature Shadows */}
      {shadowsEnabled && position === 'left' && (
        <div className="absolute inset-y-0 right-0 w-16 pointer-events-none book-left-page-spine z-10" />
      )}
      {shadowsEnabled && position === 'right' && (
        <div className="absolute inset-y-0 left-0 w-16 pointer-events-none book-right-page-spine z-10" />
      )}
      {shadowsEnabled && position === 'single' && (
        <div className="absolute inset-0 pointer-events-none book-spine-shadow opacity-40 z-10" />
      )}

      {/* Paper Surface Highlight/Texture Effect */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white/5 to-transparent mix-blend-overlay" />
    </div>
  );
};
