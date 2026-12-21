import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../game/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'hero' | 'row';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'hero' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    if (variant === 'row') {
      return (
        <button
          onClick={install}
          className="flex w-full min-h-[48px] items-center justify-between rounded-2xl bg-[#E8F5F0] px-4 py-3 text-left text-[#0D4F43] transition hover:bg-[#D4EDE4] active:scale-[0.99]"
        >
          <span className="flex items-center gap-3 font-bold">
            <Download className="h-5 w-5 shrink-0" />
            <span className="whitespace-nowrap">Install App</span>
          </span>
          <span className="text-xs font-bold text-[#1B7A68] whitespace-nowrap">Offline Ready</span>
        </button>
      );
    }

    return (
      <button
        onClick={install}
        className="btn-cream-3d flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold text-[#0D4F43] transition whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'row'
              ? 'flex w-full min-h-[48px] items-center justify-between rounded-2xl bg-[#E8F5F0] px-4 py-3 text-left text-[#0D4F43] transition hover:bg-[#D4EDE4]'
              : 'btn-cream-3d flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold text-[#0D4F43] transition whitespace-nowrap shrink-0'
          }
        >
          <span className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Add to Home Screen</span>
          </span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="animate-modal-in w-full max-w-sm rounded-3xl bg-[#FFFDF7] p-6 text-[#1D2D27] shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#0D4F43]">Install on iPhone or iPad</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFE7D6] text-[#5C4938]"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#42554D]">
                1. Tap the <strong>Share</strong> button in your Safari toolbar.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
                <br />
                3. Launch OODO Triple Match fullscreen anytime, even offline.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="btn-emerald-3d mt-5 w-full min-h-[48px] rounded-2xl font-display text-base font-bold text-white"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
