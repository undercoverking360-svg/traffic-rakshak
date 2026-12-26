import React, { useEffect } from 'react';

/**
 * Web-layer media copy protection (silent — no intrusive popup or repeating watermark).
 * OS-level screenshot & screen-recording blocking is handled natively via FLAG_SECURE in MainActivity.java.
 */
export default function ScreenGuard({ enabled = true, children }) {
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
      {children}
    </div>
  );
}
