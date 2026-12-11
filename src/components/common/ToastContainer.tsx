import {CheckCircle2, Info, X} from 'lucide-react';
import React from 'react';
import {useSettings} from '../../contexts/SettingsContext';

export const ToastContainer: React.FC = () => {
  const {toasts, dismissToast} = useSettings();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex flex-col gap-2 max-w-[calc(100vw-2rem)] w-80 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl border border-[#E8E8E8] dark:border-[#2A2A2D] bg-white dark:bg-[#141414] px-4 py-3 text-sm text-[#111111] dark:text-white shadow-lg transition-transform duration-150"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#5A9A00] dark:text-[#A3FF00] shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-[#777777] dark:text-[#9A9A9E] shrink-0" />
            )}
            <span className="truncate font-medium">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Close"
            className="p-1 rounded-md text-[#777777] hover:text-[#111111] dark:hover:text-white shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
