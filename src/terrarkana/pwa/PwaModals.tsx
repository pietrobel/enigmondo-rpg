import React from 'react';
import { Download, RefreshCw, WifiOff, X } from 'lucide-react';

interface PwaUpdateModalProps {
  onUpdateNow: () => void;
  onLater: () => void;
}

export const PwaUpdateModal: React.FC<PwaUpdateModalProps> = ({
  onUpdateNow,
  onLater,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-update-title"
      data-testid="pwa-update-modal"
      className="absolute inset-0 z-[90] bg-slate-950/92 flex items-center justify-center p-[3cqw]"
    >
      <div className="w-[46cqw] max-w-[90%] rounded-[2cqh] bg-slate-900 border-2 border-amber-400/75 p-[2.6cqw] shadow-2xl flex flex-col gap-[2cqh]">
        <div className="flex items-center gap-[0.9cqw]">
          <div className="w-[5.2cqh] h-[5.2cqh] rounded-[1.1cqh] bg-amber-500/20 border border-amber-400/60 flex items-center justify-center shrink-0">
            <RefreshCw className="w-[2.6cqh] h-[2.6cqh] text-amber-300" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="pwa-update-title"
              className="font-display text-[3.4cqh] font-bold text-slate-50 leading-tight"
            >
              Nuova versione disponibile
            </h2>
            <p className="text-[2.0cqh] text-slate-300">
              Pronta per Terrarkana
            </p>
          </div>
        </div>

        <p className="text-[2.25cqh] text-slate-200 leading-relaxed">
          È disponibile una nuova versione di Terrarkana. I tuoi salvataggi e i progressi nel regno di Sommaterra non verranno toccati.
        </p>

        <div className="grid grid-cols-2 gap-[1.2cqw] pt-[0.5cqh]">
          <button
            type="button"
            onClick={onLater}
            data-testid="pwa-update-later-btn"
            className="min-h-[7.0cqh] px-[1.4cqw] rounded-[1.2cqh] bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-bold text-[2.2cqh] cursor-pointer"
          >
            Più tardi
          </button>

          <button
            type="button"
            onClick={onUpdateNow}
            data-testid="pwa-update-now-btn"
            className="min-h-[7.0cqh] px-[1.4cqw] rounded-[1.2cqh] bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[2.2cqh] cursor-pointer shadow-lg"
          >
            Aggiorna ora
          </button>
        </div>
      </div>
    </div>
  );
};

interface OfflineNoticeBannerProps {
  isOnline: boolean;
  offlineAssetNotice: string | null;
  onDismiss: () => void;
}

export const OfflineNoticeBanner: React.FC<OfflineNoticeBannerProps> = ({
  isOnline,
  offlineAssetNotice,
  onDismiss,
}) => {
  if (!offlineAssetNotice && isOnline) return null;

  const message =
    offlineAssetNotice ??
    'Modalità offline attiva: i luoghi già caricati funzionano normalmente e il salvataggio resta intatto.';

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-notice-banner"
      className="pointer-events-auto absolute bottom-[1.6%] left-1/2 -translate-x-1/2 z-[80] max-w-[68cqw] px-[1.5cqw] py-[0.9cqh] rounded-[1.2cqh] bg-slate-900/95 border border-amber-400/70 text-slate-100 text-[1.95cqh] font-medium flex items-center gap-[0.8cqw] shadow-xl"
    >
      <WifiOff className="w-[2.2cqh] h-[2.2cqh] text-amber-300 shrink-0" aria-hidden="true" />
      <span>{message}</span>
      {offlineAssetNotice && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Chiudi avviso offline"
          className="p-[0.4cqh] rounded-[0.6cqh] bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
        >
          <X className="w-[1.8cqh] h-[1.8cqh]" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

interface PWAInstallButtonProps {
  canInstall: boolean;
  onInstall: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  canInstall,
  onInstall,
}) => {
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={onInstall}
      data-testid="pwa-install-btn"
      className="min-h-[6.5cqh] px-[1.4cqw] py-[0.8cqh] rounded-[1.1cqh] bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/70 text-sky-100 text-[2.05cqh] font-semibold flex items-center gap-[0.6cqw] cursor-pointer shadow-lg focus-visible:outline-2 focus-visible:outline-amber-400"
    >
      <Download className="w-[2.1cqh] h-[2.1cqh] text-sky-300 shrink-0" aria-hidden="true" />
      <span>Installa app</span>
    </button>
  );
};
