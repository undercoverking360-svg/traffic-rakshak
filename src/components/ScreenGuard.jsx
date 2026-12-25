import React, { useEffect, useState } from 'react';
import { ShieldAlert, Lock } from 'lucide-react';

/**
 * Web-layer screen capture / recording deterrent.
 * Note: For OS-level FLAG_SECURE blocking on Android/iOS, see native/android-setup.md.
 */
export default function ScreenGuard({ userName, enabled = true, children }) {
  const [blurred, setBlurred] = useState(false);
  const [warning, setWarning] = useState('');

  useEffect(() => {
    if (!enabled) return;

    const triggerWarning = (msg) => {
      setWarning(msg);
      setBlurred(true);
      setTimeout(() => setWarning(''), 3200);
      setTimeout(() => setBlurred(false), 1800);
    };

    const onVisibility = () => {
      if (document.hidden) setBlurred(true);
      else setBlurred(false);
    };

    const onBlur = () => setBlurred(true);
    const onFocus = () => setBlurred(false);

    const onKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        navigator.clipboard?.writeText('').catch(() => {});
        triggerWarning('Screenshots & screen recording are prohibited on Traffic Rakshak.');
      } else if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].includes(key)) {
        e.preventDefault();
        triggerWarning('Saving or printing protected educational content is disabled.');
      }
    };

    const onContextMenu = (e) => {
      if (e.target.closest('.protected-media')) {
        e.preventDefault();
        triggerWarning('Media saving is locked inside Traffic Rakshak Offline Vault.');
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('contextmenu', onContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('contextmenu', onContextMenu);
    };
  }, [enabled]);

  return (
    <div className="relative min-h-screen protected-media">
      {/* Subtle dynamic watermark to deter leaks */}
      {enabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden opacity-[0.035] dark:opacity-[0.045] select-none"
        >
          <div className="grid grid-cols-3 gap-16 -rotate-12 scale-125 py-12 text-center font-black tracking-widest text-xs text-slate-900 dark:text-white">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i}>TRAFFIC RAKSHAK • {userName || 'USER'}</div>
            ))}
          </div>
        </div>
      )}

      {/* Privacy Blur Shield when window loses focus / possible capture */}
      {enabled && blurred && (
        <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-xl text-white p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-400/40 flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold">Screen Protection Active</h2>
          <p className="text-sm text-slate-300 mt-2 max-w-sm">
            Screen recording and screenshots are prohibited inside Traffic Rakshak to protect
            offline educational content and DigiCloud documents.
          </p>
          <button
            onClick={() => setBlurred(false)}
            className="mt-5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold transition"
          >
            Resume App
          </button>
        </div>
      )}

      {/* Warning toast */}
      {warning && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[95] flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-semibold shadow-2xl animate-slide-up">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{warning}</span>
        </div>
      )}

      {children}
    </div>
  );
}
