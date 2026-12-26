import React, { useEffect, useState, useCallback } from 'react';
import { DownloadCloud, X, Sparkles, CheckCircle2 } from 'lucide-react';

export const CURRENT_VERSION_CODE = Number(import.meta.env.VITE_APP_VERSION_CODE || 10);
export const CURRENT_VERSION_NAME = import.meta.env.VITE_APP_VERSION_NAME || '1.0.10';

export async function checkLatestRelease(repoSlug) {
  const res = await fetch(`https://api.github.com/repos/${repoSlug}/releases/tags/latest`, {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const rel = await res.json();
  const body = rel.body || '';
  const codeMatch = body.match(/VERSION_CODE:(\d+)/);
  const nameMatch = body.match(/VERSION_NAME:([^\s\n]+)/);
  const remoteCode = codeMatch ? Number(codeMatch[1]) : 0;
  const remoteName = nameMatch ? nameMatch[1] : rel.name || 'Latest';
  const apkAsset = (rel.assets || []).find((a) => a.name?.endsWith('.apk'));
  if (!apkAsset) return null;
  return {
    remoteCode,
    remoteName,
    apkUrl: apkAsset.browser_download_url,
    sizeMB: (apkAsset.size / (1024 * 1024)).toFixed(2),
  };
}

export default function OtaUpdateBanner({ repoSlug, appTitle, manualTrigger, onUpToDate }) {
  const [updateInfo, setUpdateInfo] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  const runCheck = useCallback(async (isManual = false) => {
    try {
      const info = await checkLatestRelease(repoSlug);
      if (info && info.remoteCode > CURRENT_VERSION_CODE) {
        setUpdateInfo(info);
        setDismissed(false);
      } else if (isManual) {
        onUpToDate?.(`You are on the latest version (v${CURRENT_VERSION_NAME}) ✅`);
      }
    } catch {
      if (isManual) onUpToDate?.('Could not check updates right now.');
    }
  }, [repoSlug, onUpToDate]);

  useEffect(() => {
    const t = setTimeout(() => runCheck(false), 3500);
    return () => clearTimeout(t);
  }, [runCheck]);

  useEffect(() => {
    if (manualTrigger > 0) runCheck(true);
  }, [manualTrigger, runCheck]);

  if (!updateInfo || dismissed) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-sm rounded-3xl bg-zinc-950 text-white border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <DownloadCloud className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-black text-base">App Update Available</h3>
              <p className="text-[11px] text-blue-100">{appTitle} • v{updateInfo.remoteName}</p>
            </div>
          </div>
          <button onClick={() => setDismissed(true)} className="p-1.5 rounded-lg bg-white/15">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs space-y-1">
            <p className="font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Signed Direct OTA Update ({updateInfo.sizeMB} MB)
            </p>
            <p className="text-zinc-400">
              Current: v{CURRENT_VERSION_NAME} → New: v{updateInfo.remoteName}. Installs cleanly over your app without losing any saved data!
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setDismissed(true)}
              className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold"
            >
              Later
            </button>
            <a
              href={updateInfo.apkUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setDismissed(true)}
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Update Now
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
