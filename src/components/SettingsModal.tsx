import React from 'react';
import { ReaderSettings, ViewMode, ReadingDirection, FlipStyle, ThemeMode } from '../types';
import {
  Settings,
  Volume2,
  VolumeX,
  Book,
  BookOpen,
  Sparkles,
  Palette,
  X,
  Gauge
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onUpdateSettings: (newSettings: ReaderSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}) => {
  if (!isOpen) return null;

  const update = <K extends keyof ReaderSettings>(key: K, val: ReaderSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: val });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in font-serif">
      <div
        id="settings-modal-dialog"
        className="relative w-full max-w-lg bg-[#FAF9F6] dark:bg-neutral-900 text-[#1A1A1A] dark:text-neutral-100 rounded-sm shadow-2xl border border-[#1A1A1A]/15 dark:border-neutral-800 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-[#1A1A1A]/10 dark:border-neutral-800">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.3em] opacity-60 font-sans-clean font-bold">
              Reader Configuration
            </span>
            <h2 className="text-xl font-bold tracking-tight font-editorial-title">
              DISPLAY & BINDING PREFERENCES
            </h2>
          </div>
          <button
            id="btn-close-settings-modal"
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#1A1A1A]/15 dark:border-white/15 flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto space-y-6 flex-1 text-sm font-sans-clean">
          {/* Reading Direction */}
          <div className="space-y-2">
            <label className="font-bold block text-[10px] tracking-widest uppercase opacity-70">
              読書方向 (開き方)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => update('direction', 'ltr')}
                className={`p-3 rounded-sm border text-left flex items-start gap-2.5 transition cursor-pointer ${
                  settings.direction === 'ltr'
                    ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] font-medium shadow-xs'
                    : 'border-[#1A1A1A]/15 dark:border-neutral-800 hover:bg-[#1A1A1A]/5'
                }`}
              >
                <Book className="w-4 h-4 mt-0.5" />
                <div>
                  <div className="font-bold text-xs">左開き (LTR)</div>
                  <div className="text-[11px] opacity-75 mt-0.5">洋書・図録・カタログ</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => update('direction', 'rtl')}
                className={`p-3 rounded-sm border text-left flex items-start gap-2.5 transition cursor-pointer ${
                  settings.direction === 'rtl'
                    ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] font-medium shadow-xs'
                    : 'border-[#1A1A1A]/15 dark:border-neutral-800 hover:bg-[#1A1A1A]/5'
                }`}
              >
                <BookOpen className="w-4 h-4 mt-0.5" />
                <div>
                  <div className="font-bold text-xs">右開き (RTL)</div>
                  <div className="text-[11px] opacity-75 mt-0.5">マンガ・縦書き画集</div>
                </div>
              </button>
            </div>
          </div>

          {/* View Mode */}
          <div className="space-y-2">
            <label className="font-bold block text-[10px] tracking-widest uppercase opacity-70">
              表示レイアウト
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: 'auto', label: '自動判定', sub: '画面幅に応じる' },
                  { key: 'single', label: '単ページ', sub: '1ページのみ' },
                  { key: 'spread', label: '見開き', sub: '2ページ見開き' }
                ] as const
              ).map((mode) => (
                <button
                  key={mode.key}
                  type="button"
                  onClick={() => update('viewMode', mode.key as ViewMode)}
                  className={`p-2.5 rounded-sm border text-center transition cursor-pointer ${
                    settings.viewMode === mode.key
                      ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] font-medium shadow-xs'
                      : 'border-[#1A1A1A]/15 dark:border-neutral-800 hover:bg-[#1A1A1A]/5'
                  }`}
                >
                  <div className="text-xs font-bold">{mode.label}</div>
                  <div className="text-[10px] opacity-70 mt-0.5">{mode.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Flip Animation Style */}
          <div className="space-y-2">
            <label className="font-bold block text-[10px] tracking-widest uppercase opacity-70">
              めくりアニメーション効果
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => update('flipStyle', 'curl')}
                className={`p-3 rounded-sm border text-left transition cursor-pointer ${
                  settings.flipStyle === 'curl'
                    ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] font-medium shadow-xs'
                    : 'border-[#1A1A1A]/15 dark:border-neutral-800 hover:bg-[#1A1A1A]/5'
                }`}
              >
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  3D ページカール (推奨)
                </div>
                <div className="text-[11px] opacity-75 mt-1">リアルな陰影と立体回転</div>
              </button>

              <button
                type="button"
                onClick={() => update('flipStyle', 'slide')}
                className={`p-3 rounded-sm border text-left transition cursor-pointer ${
                  settings.flipStyle === 'slide'
                    ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] font-medium shadow-xs'
                    : 'border-[#1A1A1A]/15 dark:border-neutral-800 hover:bg-[#1A1A1A]/5'
                }`}
              >
                <div className="text-xs font-bold">スムーズスライド</div>
                <div className="text-[11px] opacity-75 mt-1">軽快な横スワイプ</div>
              </button>
            </div>
          </div>

          {/* Theme / Palette */}
          <div className="space-y-2">
            <label className="font-bold block text-[10px] tracking-widest uppercase opacity-70 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              背景アンビエンス
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { key: 'light', label: 'Art Gallery', color: '#FAF9F6', border: '#1A1A1A' },
                  { key: 'sepia', label: 'Sepia Parchment', color: '#F5EFE6', border: '#D9CBBA' },
                  { key: 'kraft', label: 'Vintage Kraft', color: '#EBDDCB', border: '#C5B39A' },
                  { key: 'dark', label: 'Obsidian Night', color: '#141414', border: '#2A2A2A' }
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => update('theme', t.key as ThemeMode)}
                  className={`p-2.5 rounded-sm border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                    settings.theme === t.key
                      ? 'border-[#1A1A1A] dark:border-white ring-1 ring-[#1A1A1A] bg-white dark:bg-neutral-800 font-bold'
                      : 'border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30'
                  }`}
                >
                  <div
                    className="w-5 h-5 rounded-full border shadow-xs"
                    style={{ backgroundColor: t.color, borderColor: t.border }}
                  />
                  <span className="text-[11px] text-center leading-tight">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sound & Auto-flip Speed */}
          <div className="space-y-4 pt-4 border-t border-[#1A1A1A]/10 dark:border-neutral-800">
            {/* Audio Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full border border-[#1A1A1A]/15 flex items-center justify-center">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <VolumeX className="w-4 h-4 opacity-40" />
                  )}
                </div>
                <div>
                  <div className="font-bold text-xs">ページめくり音効果</div>
                  <div className="text-[10px] opacity-60">リアルな紙のこすれ音 (Web Audio)</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => update('soundEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#1A1A1A] rounded cursor-pointer"
              />
            </div>

            {/* Auto-flip speed */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="font-bold text-xs flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5" />
                  ペラペラ自動送り間隔
                </div>
                <span className="text-xs font-mono font-bold">
                  {(settings.autoFlipInterval / 1000).toFixed(1)} 秒/ページ
                </span>
              </div>
              <input
                type="range"
                min="400"
                max="4000"
                step="200"
                value={settings.autoFlipInterval}
                onChange={(e) => update('autoFlipInterval', parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-[#1A1A1A]/15 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-[#1A1A1A] dark:accent-white"
              />
              <div className="flex justify-between text-[10px] opacity-50 font-mono">
                <span>高速 (0.4s)</span>
                <span>標準 (2.0s)</span>
                <span>読書 (4.0s)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-[#1A1A1A]/10 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 flex justify-end font-sans-clean">
          <button
            id="btn-close-settings-done"
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-xs font-bold tracking-wider uppercase rounded-full bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white dark:bg-white dark:text-[#1A1A1A] shadow-md transition cursor-pointer"
          >
            完了
          </button>
        </div>
      </div>
    </div>
  );
};

