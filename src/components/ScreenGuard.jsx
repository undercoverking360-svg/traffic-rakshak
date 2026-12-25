import React, { useEffect } from 'react';

/**
 * Web-layer media copy protection (silent — no intrusive popup).
 * OS-level screenshot & screen-recording blocking is handled natively via FLAG_SECURE in MainActivity.java.
 */
export default function ScreenGuard({ userName, enabled = true, children }) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        navigator.clipboard?.writeText('').catch(() => {});
      } else if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'u'].includes(key)) {
        e.preventDefault();
      }
    };

    const onContextMenu = (e) => {
      if (e.target.closest('.protected-media')) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('contextmenu', onContextMenu);

    return () => {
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
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden opacity-[0.03] dark:opacity-[0.04] select-none"
        >
          <div className="grid grid-cols-3 gap-16 -rotate-12 scale-125 py-12 text-center font-black tracking-widest text-xs text-slate-900 dark:text-white">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i}>TRAFFIC RAKSHAK • {userName || 'USER'}</div>
            ))}
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
