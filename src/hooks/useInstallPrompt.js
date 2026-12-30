import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storage';
import { androidBridge } from '../services/androidBridge';
import { loadFromStorage, saveToStorage } from '../utils/storage';

/**
 * Manages the PWA install banner visibility and native browser `beforeinstallprompt` event.
 */
export function useInstallPrompt() {
  const [showBanner, setShowBanner] = useState(() => {
    if (androidBridge.isAvailable()) return false;
    if (loadFromStorage(STORAGE_KEYS.HIDE_INSTALL_BANNER, false)) return false;
    return !window.matchMedia('(display-mode: standalone)').matches;
  });
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
    };
  }, []);

  const dismissBanner = useCallback(() => {
    setShowBanner(false);
    saveToStorage(STORAGE_KEYS.HIDE_INSTALL_BANNER, true);
  }, []);

  const triggerInstall = useCallback(() => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  return {
    showBanner,
    canPromptInstall: Boolean(deferredPrompt),
    dismissBanner,
    triggerInstall,
  };
}
