import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, registration) {
      if (!registration) return;

      const checkForUpdate = async () => {
        if (registration.installing || !navigator.onLine) return;
        try {
          const resp = await fetch(swUrl, {
            cache: 'no-store',
            headers: {
              'cache-control': 'no-cache',
            },
          });
          if (resp?.status === 200) {
            await registration.update();
          }
        } catch {
          // Offline or network hiccup — skip silently
        }
      };

      // Check immediately when the app opens and whenever user returns to it
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdate();
        }
      });

      // Also check periodically while open (every 30 minutes)
      setInterval(checkForUpdate, 30 * 60 * 1000);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 rounded-xl bg-[#181614] text-[#FAF8F4] border border-[#B8862D]/50 shadow-xl p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#E3B353]">
          Update Available
        </p>
        <p className="text-xs text-[#D6CFC2] mt-0.5">
          A new version of VaultLink is ready.
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-[#E04F26] hover:bg-[#C9411C] text-[#FAF8F4] transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Update
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          className="p-1.5 rounded-md text-[#A89F91] hover:text-[#FAF8F4] hover:bg-[#2C2824]"
          aria-label="Dismiss update notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
