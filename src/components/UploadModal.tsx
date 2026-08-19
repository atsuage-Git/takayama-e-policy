import React, { useState, useRef } from 'react';
import { PageItem } from '../types';
import { createPageItemFromFile, SAMPLE_PAGES } from '../utils/sampleData';
import { sortPagesByLeadingNumber, extractLeadingNumber } from '../utils/sorting';
import {
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CheckCircle2,
  X
} from 'lucide-react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: PageItem[];
  onUpdatePages: (newPages: PageItem[]) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  pages,
  onUpdatePages
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [localPages, setLocalPages] = useState<PageItem[]>(pages);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Process selected files asynchronously
  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsProcessing(true);

    try {
      const fileArray = Array.from(files).filter((file) =>
        file.type.startsWith('image/')
      );

      if (fileArray.length === 0) {
        alert('画像ファイル（PNG, JPG, WebP, SVGなど）を選択してください。');
        setIsProcessing(false);
        return;
      }

      // Process all files in parallel asynchronously
      const newPagePromises = fileArray.map((file, idx) =>
        createPageItemFromFile(file, localPages.length + idx)
      );
      const createdPages = await Promise.all(newPagePromises);

      // Merge and auto-sort strictly by leading number
      const combined = [...localPages, ...createdPages];
      const sorted = sortPagesByLeadingNumber(combined);
      setLocalPages(sorted);
    } catch (err) {
      console.error('Error loading files:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const movePage = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= localPages.length) return;
    const updated = [...localPages];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setLocalPages(updated);
  };

  const removePage = (index: number) => {
    const updated = localPages.filter((_, i) => i !== index);
    setLocalPages(updated);
  };

  const handleApply = () => {
    if (localPages.length === 0) {
      alert('少なくとも1枚の画像が必要です。サンプルを読み込むか画像を追加してください。');
      return;
    }
    onUpdatePages(localPages);
    onClose();
  };

  const handleLoadSamples = () => {
    setLocalPages(SAMPLE_PAGES);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in font-serif">
      <div
        id="upload-modal-dialog"
        className="relative w-full max-w-2xl bg-[#FAF9F6] dark:bg-neutral-900 text-[#1A1A1A] dark:text-neutral-100 rounded-sm shadow-2xl border border-[#1A1A1A]/15 dark:border-neutral-800 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-[#1A1A1A]/10 dark:border-neutral-800">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.3em] opacity-60 font-sans-clean font-bold">
              Gallery Curation
            </span>
            <h2 className="text-xl font-bold tracking-tight font-editorial-title">
              MANAGE & SORT EXHIBITS
            </h2>
          </div>
          <button
            id="btn-close-upload-modal"
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-[#1A1A1A]/15 dark:border-white/15 flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-8 overflow-y-auto space-y-6 flex-1 font-sans-clean">
          {/* Dropzone */}
          <div
            id="dropzone-area"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed rounded-sm p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
              isDragging
                ? 'border-[#1A1A1A] bg-[#1A1A1A]/5 scale-[0.99]'
                : 'border-[#1A1A1A]/20 dark:border-neutral-700 hover:border-[#1A1A1A] hover:bg-[#1A1A1A]/5'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="w-12 h-12 rounded-full border border-[#1A1A1A]/15 flex items-center justify-center text-[#1A1A1A] dark:text-white mb-3">
              <Upload className="w-5 h-5 stroke-[1.5]" />
            </div>
            <p className="text-sm font-bold tracking-wide uppercase mb-1">
              画像をドラッグ＆ドロップ、またはクリックして追加
            </p>
            <p className="text-xs text-[#1A1A1A]/60 dark:text-neutral-400 max-w-md">
              ファイル名の先頭の数字（例: <span className="font-mono text-[#1A1A1A] dark:text-white font-bold">1.jpg</span>, <span className="font-mono text-[#1A1A1A] dark:text-white font-bold">02_page.png</span>, <span className="font-mono text-[#1A1A1A] dark:text-white font-bold">10_xxx.webp</span>）の昇順で自動配置されます。
            </p>
            {isProcessing && (
              <div className="mt-3 text-xs text-emerald-600 font-semibold flex items-center gap-1.5 animate-pulse">
                <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-ping"></span>
                <span>画像を非同期処理・デコード中...</span>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                id="btn-load-sample-book"
                type="button"
                onClick={handleLoadSamples}
                className="text-xs px-3.5 py-2 rounded-sm border border-[#1A1A1A]/20 dark:border-neutral-700 hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                サンプル画集を読み込む
              </button>
              <button
                id="btn-sort-auto"
                type="button"
                onClick={() => setLocalPages(sortPagesByLeadingNumber(localPages))}
                className="text-xs px-3.5 py-2 rounded-sm border border-[#1A1A1A]/20 dark:border-neutral-700 hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors font-medium cursor-pointer"
              >
                先頭番号順で再ソート
              </button>
            </div>
            <button
              id="btn-clear-all-pages"
              type="button"
              onClick={() => setLocalPages([])}
              className="text-xs px-3 py-1.5 text-neutral-500 hover:text-red-600 transition cursor-pointer"
            >
              全消去
            </button>
          </div>

          {/* Page List Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#1A1A1A]/50">
              <span>登録ページ一覧 ({localPages.length}枚)</span>
              <span>INDEX SEQUENCE</span>
            </div>

            {localPages.length === 0 ? (
              <div className="p-8 text-center border border-dashed rounded-sm border-[#1A1A1A]/10 text-neutral-400 text-sm">
                登録された画像がありません。画像をアップロードしてください。
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 no-scrollbar">
                {localPages.map((page, idx) => (
                  <div
                    key={page.id}
                    className="flex items-center justify-between p-2.5 rounded-sm border border-[#1A1A1A]/10 dark:border-neutral-800 bg-white/70 dark:bg-neutral-800/40 hover:bg-white dark:hover:bg-neutral-800 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Sequence badge */}
                      <span className="w-7 h-7 rounded-sm bg-[#1A1A1A]/5 dark:bg-white/10 text-[#1A1A1A] dark:text-white text-xs font-mono font-bold flex items-center justify-center flex-shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>

                      {/* Small thumbnail */}
                      <div className="w-8 h-11 rounded-xs bg-[#1A1A1A]/5 overflow-hidden flex-shrink-0 border border-[#1A1A1A]/10">
                        <img
                          src={page.url}
                          alt={page.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      {/* File Name & Extracted index */}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate max-w-[200px] sm:max-w-[280px]">
                          {page.name}
                        </p>
                        <p className="text-[10px] text-[#1A1A1A]/60 dark:text-neutral-400 flex items-center gap-1.5 font-sans-clean">
                          先頭番号: <span className="font-mono font-bold text-[#1A1A1A] dark:text-white">#{extractLeadingNumber(page.name)}</span>
                          {page.sourceType === 'sample' && (
                            <span className="text-[9px] px-1 bg-[#1A1A1A]/5 text-[#1A1A1A] rounded-xs uppercase tracking-wider">Sample</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => movePage(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 rounded-sm hover:bg-[#1A1A1A]/10 text-neutral-600 disabled:opacity-20 cursor-pointer"
                        title="上へ"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePage(idx, 'down')}
                        disabled={idx === localPages.length - 1}
                        className="p-1.5 rounded-sm hover:bg-[#1A1A1A]/10 text-neutral-600 disabled:opacity-20 cursor-pointer"
                        title="下へ"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePage(idx)}
                        className="p-1.5 rounded-sm hover:bg-red-50 text-red-500 transition cursor-pointer ml-1"
                        title="削除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 border-t border-[#1A1A1A]/10 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 font-sans-clean">
          <span className="text-xs text-[#1A1A1A]/60 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            昇順ソート済み
          </span>
          <div className="flex items-center gap-3">
            <button
              id="btn-cancel-upload"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-full border border-[#1A1A1A]/20 hover:bg-[#1A1A1A]/5 transition cursor-pointer"
            >
              キャンセル
            </button>
            <button
              id="btn-apply-upload"
              type="button"
              onClick={handleApply}
              className="px-6 py-2 text-xs font-bold tracking-wider uppercase rounded-full bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 text-white dark:bg-white dark:text-[#1A1A1A] shadow-md transition cursor-pointer"
            >
              リーダーに反映 ({localPages.length}枚)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

