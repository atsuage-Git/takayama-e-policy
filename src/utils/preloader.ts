import { PageItem } from '../types';

/**
 * Asynchronous Image Preloader & Cache Manager
 * Uses browser image decoding API (img.decode()) and promise-based ahead-of-time loading
 */
class ImagePreloader {
  private cache = new Map<string, HTMLImageElement>();
  private loadingPromises = new Map<string, Promise<HTMLImageElement>>();
  private thumbnailCache = new Map<string, string>();

  /**
   * Preloads a single image asynchronously with priority decoding
   */
  public async preloadImage(url: string): Promise<HTMLImageElement> {
    if (this.cache.has(url)) {
      return this.cache.get(url)!;
    }

    if (this.loadingPromises.has(url)) {
      return this.loadingPromises.get(url)!;
    }

    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      if (url.startsWith('http://') || url.startsWith('https://')) {
        img.crossOrigin = 'anonymous';
      }
      img.src = url;

      // If already complete in memory
      if (img.complete && img.naturalWidth > 0) {
        this.cache.set(url, img);
        this.loadingPromises.delete(url);
        resolve(img);
        return;
      }

      // Handle load and async decode
      img.onload = async () => {
        try {
          if ('decode' in img && typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
        } catch {
          // Continue if decode fails
        }
        this.cache.set(url, img);
        this.loadingPromises.delete(url);
        resolve(img);
      };

      img.onerror = () => {
        this.loadingPromises.delete(url);
        // Fallback resolve or reject gracefully
        this.cache.set(url, img);
        resolve(img);
      };
    });

    this.loadingPromises.set(url, promise);
    return promise;
  }

  /**
   * Preloads adjacent pages asynchronously around the current index
   * e.g., current, +1, -1, +2, -2, +3, -3...
   */
  public preloadAdjacentPages(
    pages: PageItem[],
    currentIndex: number,
    radius: number = 4
  ): void {
    if (!pages || pages.length === 0) return;

    // Build prioritized index list
    const indicesToLoad: number[] = [currentIndex];
    for (let r = 1; r <= radius; r++) {
      if (currentIndex + r < pages.length) indicesToLoad.push(currentIndex + r);
      if (currentIndex - r >= 0) indicesToLoad.push(currentIndex - r);
    }

    // Fire asynchronous preload requests non-blockingly
    indicesToLoad.forEach((idx) => {
      const page = pages[idx];
      if (page && page.url) {
        this.preloadImage(page.url).catch(() => {
          // Silent catch for background preloading
        });
      }
    });
  }

  /**
   * Preloads all pages in the background with concurrency control
   */
  public async preloadAll(
    pages: PageItem[],
    onProgress?: (loaded: number, total: number) => void
  ): Promise<void> {
    if (!pages.length) return;

    let loadedCount = 0;
    const total = pages.length;

    // Concurrent pool size
    const concurrency = 3;
    const queue = [...pages];

    const worker = async () => {
      while (queue.length > 0) {
        const item = queue.shift();
        if (!item) break;
        try {
          await this.preloadImage(item.url);
        } catch {
          // Continue even if one fails
        }
        loadedCount++;
        if (onProgress) {
          onProgress(loadedCount, total);
        }
      }
    };

    const workers = Array.from({ length: Math.min(concurrency, pages.length) }, () => worker());
    await Promise.all(workers);
  }

  /**
   * Generates a lightweight thumbnail asynchronously using Canvas
   */
  public async generateThumbnail(url: string, maxWidth = 160, maxHeight = 220): Promise<string> {
    if (this.thumbnailCache.has(url)) {
      return this.thumbnailCache.get(url)!;
    }

    try {
      const img = await this.preloadImage(url);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return url;

      let width = img.naturalWidth || 400;
      let height = img.naturalHeight || 600;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = Math.max(width, 10);
      canvas.height = Math.max(height, 10);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const thumbData = canvas.toDataURL('image/jpeg', 0.8);
      this.thumbnailCache.set(url, thumbData);
      return thumbData;
    } catch {
      return url; // fallback to original
    }
  }

  /**
   * Cleans up blob URLs when no longer needed
   */
  public clearAll() {
    this.cache.clear();
    this.loadingPromises.clear();
    this.thumbnailCache.clear();
  }
}

export const imagePreloader = new ImagePreloader();
