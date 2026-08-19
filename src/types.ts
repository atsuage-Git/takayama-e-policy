export interface PageItem {
  id: string;
  name: string;
  url: string;
  thumbnailUrl?: string;
  extractedNumber: number;
  width?: number;
  height?: number;
  loaded: boolean;
  error?: boolean;
  sourceType: 'uploaded' | 'sample';
}

export type ViewMode = 'single' | 'spread' | 'auto';
export type ReadingDirection = 'ltr' | 'rtl'; // ltr: Left to Right (洋書・左開き), rtl: Right to Left (マンガ・右開き)
export type FlipStyle = '3d-page' | 'curl' | 'slide' | 'stack';
export type ThemeMode = 'dark' | 'light' | 'sepia' | 'kraft';

export interface ReaderSettings {
  viewMode: ViewMode;
  direction: ReadingDirection;
  flipStyle: FlipStyle;
  theme: ThemeMode;
  soundEnabled: boolean;
  soundVolume: number;
  autoFlipInterval: number; // in milliseconds (e.g. 800ms for rapid flip, 3000ms for read)
  showPageNumbers: boolean;
  fitMode: 'contain' | 'cover';
  shadowsEnabled: boolean;
}

export interface PreloadProgress {
  total: number;
  loaded: number;
  percentage: number;
  isComplete: boolean;
}
