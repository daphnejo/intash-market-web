import {Download, Share, WifiOff, X} from 'lucide-react';
import React, {useState} from 'react';
import {useSettings} from '../../contexts/SettingsContext';
import {useOnlineStatus, usePWAInstall} from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {t, showToast} = useSettings();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          const accepted = await install();
          if (accepted) showToast(t.pwa.installedToast, 'success');
        }}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'px-3 py-1.5 text-xs bg-[#111111] text-white dark:bg-[#A3FF00] dark:text-[#0A0A0A]'
            : 'px-4 py-2 text-xs bg-[#A3FF00] text-[#111111] hover:bg-[#94EB00]'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t.header.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E8E8E8] dark:border-[#2A2A2D] px-3 py-1.5 text-xs font-medium text-[#111111] dark:text-white hover:bg-[#EFF1ED] dark:hover:bg-[#1C1C1E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Share className="w-3.5 h-3.5" />
          <span>{t.header.installIOS}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-2xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-white dark:bg-[#141414] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-base font-semibold text-[#111111] dark:text-white">
                  {t.pwa.iosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg text-[#777777] hover:text-[#111111] dark:hover:text-white"
                  aria-label={t.pwa.close}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-3 space-y-2 text-sm text-[#555555] dark:text-[#B5B5B8]">
                <p>{t.pwa.iosStep1}</p>
                <p>{t.pwa.iosStep2}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#A3FF00] py-2.5 text-sm font-semibold text-[#111111] hover:bg-[#94EB00] transition-colors"
              >
                {t.pwa.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const {t} = useSettings();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 md:bottom-6 md:left-6 z-50 flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-[#141414] px-3.5 py-2 text-xs font-medium text-white shadow-lg max-w-[calc(100vw-2rem)]"
    >
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      <span>{t.pwa.offlineNotice}</span>
    </div>
  );
};
