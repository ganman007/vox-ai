import React, { useState, useEffect } from 'react';
import { KokoroPrecision } from '../../types';
import { KOKORO_PRECISION_SPECS } from '../../data/mockData';
import {
  ModelCacheStatus,
  ModelDownloadProgress,
  downloadAndCacheModel,
  getAllModelCacheStatuses,
  removeCachedModel,
  clearAllCachedKokoroModels,
  getBrowserStorageUsage,
} from '../../utils/modelCacheManager';

interface ModelCacheModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPrecision: KokoroPrecision;
  onSelectPrecision: (precision: KokoroPrecision) => void;
}

export const ModelCacheModal: React.FC<ModelCacheModalProps> = ({
  isOpen,
  onClose,
  selectedPrecision,
  onSelectPrecision,
}) => {
  const [cacheStatuses, setCacheStatuses] = useState<Record<KokoroPrecision, ModelCacheStatus> | null>(null);
  const [activeDownload, setActiveDownload] = useState<ModelDownloadProgress | null>(null);
  const [storageInfo, setStorageInfo] = useState<{ usedMB: number; quotaMB: number }>({ usedMB: 0, quotaMB: 10240 });
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const refreshStatuses = async () => {
    const statuses = await getAllModelCacheStatuses();
    setCacheStatuses(statuses);
    const usage = await getBrowserStorageUsage();
    setStorageInfo(usage);
  };

  useEffect(() => {
    if (isOpen) {
      refreshStatuses();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDownload = async (precision: KokoroPrecision) => {
    setActiveDownload({
      precision,
      isDownloading: true,
      progressPercent: 0,
      downloadedMB: 0,
      totalMB: KOKORO_PRECISION_SPECS[precision].memoryMB,
      speedMBs: 0,
      statusText: 'Connecting to neural checkpoint weights repository...',
    });

    const success = await downloadAndCacheModel(precision, (progress) => {
      setActiveDownload(progress);
    });

    if (success) {
      setFeedbackMessage(`Kokoro-82M (${precision.toUpperCase()}) cached in browser storage!`);
      setTimeout(() => setFeedbackMessage(null), 4000);
      await refreshStatuses();
    }
    setActiveDownload(null);
  };

  const handleRemove = async (precision: KokoroPrecision) => {
    await removeCachedModel(precision);
    setFeedbackMessage(`Removed Kokoro-82M (${precision.toUpperCase()}) from browser cache.`);
    setTimeout(() => setFeedbackMessage(null), 3000);
    await refreshStatuses();
  };

  const handleClearAll = async () => {
    await clearAllCachedKokoroModels();
    setFeedbackMessage('All Kokoro model weights cleared from browser storage.');
    setTimeout(() => setFeedbackMessage(null), 3000);
    await refreshStatuses();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="glass-panel w-full max-w-3xl rounded-2xl border border-white/20 p-6 md:p-8 flex flex-col gap-6 shadow-2xl relative overflow-hidden bg-[#0a0c14] max-h-[90vh] overflow-y-auto">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#0066FF]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        {/* Header */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#0066FF] text-2xl">database</span>
              <h3 className="font-display text-2xl font-bold text-white">
                Browser Cache Model Manager
              </h3>
            </div>
            <p className="text-xs md:text-sm text-[#94A3B8] max-w-xl leading-relaxed">
              Kokoro-82M weights are cached locally in your browser's persistent CacheStorage (<code className="text-[#0066FF] font-mono">window.caches</code>) for instantaneous, zero-latency synthesis with full offline availability.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Feedback Alert */}
        {feedbackMessage && (
          <div className="p-3 rounded-xl bg-[#0066FF]/15 border border-[#0066FF]/40 text-[#0066FF] font-mono text-xs flex items-center gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-sm">info</span>
            {feedbackMessage}
          </div>
        )}

        {/* Active Download Progress Widget */}
        {activeDownload && activeDownload.isDownloading && (
          <div className="p-4 rounded-xl bg-[#050505] border border-[#0066FF]/40 space-y-3 relative overflow-hidden animate-fade-in">
            <div className="flex justify-between items-center font-mono text-xs">
              <div className="flex items-center gap-2 text-white font-bold">
                <span className="w-2 h-2 rounded-full bg-[#0066FF] animate-ping"></span>
                <span>Downloading Kokoro-82M ({activeDownload.precision.toUpperCase()})</span>
              </div>
              <span className="text-[#0066FF] font-semibold">{activeDownload.progressPercent}%</span>
            </div>

            <div className="w-full h-2.5 bg-[#1d1f28] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0066FF] to-cyan-400 shadow-[0_0_12px_rgba(0,102,255,1)] transition-all duration-150"
                style={{ width: `${activeDownload.progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center font-mono text-[11px] text-[#94A3B8]">
              <span>{activeDownload.statusText}</span>
              <div className="flex items-center gap-3">
                <span className="text-white">
                  {activeDownload.downloadedMB} / {activeDownload.totalMB} MB
                </span>
                <span className="text-emerald-400 font-semibold">{activeDownload.speedMBs} MB/s</span>
              </div>
            </div>
          </div>
        )}

        {/* Quantization Models Cache Roster */}
        <div className="space-y-4 relative z-10">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[#0066FF] text-base">memory</span>
            Quantized Checkpoint Packages
          </span>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['q4', 'q8', 'fp32'] as KokoroPrecision[]).map((prec) => {
              const spec = KOKORO_PRECISION_SPECS[prec];
              const status = cacheStatuses ? cacheStatuses[prec] : null;
              const isCached = status?.isCached;
              const isCurrent = selectedPrecision === prec;
              const isThisDownloading = activeDownload?.precision === prec && activeDownload.isDownloading;

              return (
                <div
                  key={prec}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                    isCurrent
                      ? 'bg-[#0066FF]/10 border-[#0066FF] shadow-[0_0_20px_rgba(0,102,255,0.2)]'
                      : 'bg-[#10131c] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-xs uppercase px-2 py-0.5 rounded bg-[#0066FF] text-white font-bold">
                        {prec.toUpperCase()}
                      </span>
                      <span className="font-mono text-xs text-[#94A3B8]">
                        {spec.memoryMB} MB
                      </span>
                    </div>

                    <h4 className="font-display font-semibold text-base text-white">
                      {spec.name}
                    </h4>

                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isCached ? 'bg-emerald-400' : 'bg-[#717175]'
                        }`}
                      ></span>
                      <span className={isCached ? 'text-emerald-400 font-semibold' : 'text-[#94A3B8]'}>
                        {isCached ? 'Cached in Browser' : 'Not Downloaded'}
                      </span>
                    </div>

                    <div className="space-y-1 font-mono text-[11px] text-[#94A3B8] pt-2 border-t border-white/5">
                      <div className="flex justify-between">
                        <span>Speed:</span>
                        <span className="text-white">{spec.speedMultiplier}x RTF</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Latency:</span>
                        <span className="text-white">~{spec.latencyMs}ms</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/10">
                    {!isCached ? (
                      <button
                        onClick={() => handleDownload(prec)}
                        disabled={isThisDownloading || (activeDownload?.isDownloading ?? false)}
                        className={`w-full py-2 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isThisDownloading
                            ? 'bg-white/10 text-[#94A3B8] cursor-not-allowed'
                            : 'bg-[#0066FF] text-white hover:bg-[#1a75ff] shadow-[0_0_10px_rgba(0,102,255,0.4)]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">
                          {isThisDownloading ? 'hourglass_top' : 'download'}
                        </span>
                        {isThisDownloading ? 'Downloading...' : 'Download & Cache'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            onSelectPrecision(prec);
                            onClose();
                          }}
                          className="flex-1 py-1.5 rounded-lg bg-[#0066FF]/20 hover:bg-[#0066FF]/30 text-[#0066FF] font-mono text-xs font-semibold uppercase border border-[#0066FF]/30 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">check</span>
                          Select
                        </button>
                        <button
                          onClick={() => handleRemove(prec)}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 flex items-center justify-center cursor-pointer transition-colors"
                          title="Remove from Browser Cache"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Browser Storage Quota HUD */}
        <div className="p-4 rounded-xl bg-[#050505] border border-white/10 space-y-2 font-mono text-xs relative z-10">
          <div className="flex justify-between items-center text-[#94A3B8]">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[#0066FF] text-sm">storage</span>
              Browser Storage Quota (CacheStorage API)
            </span>
            <span className="text-white">
              {storageInfo.usedMB} MB allocated / {storageInfo.quotaMB} MB limit
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#1d1f28] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0066FF]"
              style={{
                width: `${Math.min(100, Math.max(2, (storageInfo.usedMB / Math.max(1, storageInfo.quotaMB)) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-2 border-t border-white/10 relative z-10">
          <button
            onClick={handleClearAll}
            className="px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">delete_sweep</span>
            Clear All Caches
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
