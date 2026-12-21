import { useCallback, useEffect, useRef, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PwaManagerState {
  isOnline: boolean;
  offlineAssetNotice: string | null;
  updateAvailable: boolean;
  canInstall: boolean;
  isIosSafari: boolean;
  isStandalone: boolean;
  dismissOfflineNotice: () => void;
  applyUpdateNow: () => void;
  dismissUpdatePrompt: () => void;
  triggerInstall: () => Promise<void>;
}

export function usePwaManager(): PwaManagerState {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineAssetNotice, setOfflineAssetNotice] = useState<string | null>(null);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
      window.matchMedia?.('(display-mode: fullscreen)').matches ||
      window.matchMedia?.('(display-mode: standalone)').matches ||
      nav.standalone === true
    );
  });

  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const reloadingRef = useRef<boolean>(false);

  const isIosSafari =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    /safari/i.test(navigator.userAgent) &&
    !/crios|fxios|edgios/i.test(navigator.userAgent);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      setOfflineAssetNotice(null);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    if (!import.meta.env.PROD) return;

    let cancelled = false;

    const onSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'TERRARKANA_OFFLINE_MISSING') {
        setOfflineAssetNotice(
          'Alcune risorse non sono ancora state salvate per l’uso offline. Connettiti alla rete per caricarle: i tuoi salvataggi restano al sicuro.'
        );
      }
    };

    const onControllerChange = () => {
      if (reloadingRef.current) return;
      reloadingRef.current = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('message', onSwMessage);

    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        if (cancelled) return;

        const markWaiting = (worker: ServiceWorker | null) => {
          if (!worker) return;
          waitingWorkerRef.current = worker;
          setUpdateAvailable(true);
        };

        if (registration.waiting) {
          markWaiting(registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              markWaiting(registration.waiting ?? installing);
            }
          });
        });

        registration.update().catch(() => {
          // Controllo aggiornamenti silenzioso quando offline
        });
      })
      .catch(() => {
        // Registrazione Service Worker non disponibile in questo contesto
      });

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('message', onSwMessage);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const applyUpdateNow = useCallback(() => {
    setUpdateAvailable(false);
    const waiting = waitingWorkerRef.current;
    if (waiting) {
      waiting.postMessage({ type: 'SKIP_WAITING' });
      window.setTimeout(() => {
        if (!reloadingRef.current) {
          reloadingRef.current = true;
          window.location.reload();
        }
      }, 600);
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, []);

  const dismissUpdatePrompt = useCallback(() => {
    setUpdateAvailable(false);
  }, []);

  const dismissOfflineNotice = useCallback(() => {
    setOfflineAssetNotice(null);
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch {
      // Prompt annullato
    } finally {
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  return {
    isOnline,
    offlineAssetNotice,
    updateAvailable,
    canInstall: Boolean(deferredPrompt) && !isInstalled,
    isIosSafari: isIosSafari && !isInstalled,
    isStandalone: isInstalled,
    dismissOfflineNotice,
    applyUpdateNow,
    dismissUpdatePrompt,
    triggerInstall,
  };
}
