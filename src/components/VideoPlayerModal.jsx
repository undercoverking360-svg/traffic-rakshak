import React, { useEffect, useState } from 'react';
import { X, Heart, Download, Check, Shield, Sparkles, WifiOff } from 'lucide-react';
import { getOfflineAssetById } from '../lib/offlineVault.js';
import { extractDriveId, getDrivePreviewUrl } from '../lib/driveUtils.js';

export default function VideoPlayerModal({ video, isFav, isOffline, isDownloading, onToggleFav, onDownloadOffline, onClose }) {
  const [offlineSrc, setOfflineSrc] = useState('');

  useEffect(() => {
    let objUrl = '';
    setOfflineSrc('');
    if (!video?.id) return;

    getOfflineAssetById(video.id)
      .then((asset) => {
        if (asset?.blob instanceof Blob) {
          objUrl = URL.createObjectURL(asset.blob);
          setOfflineSrc(objUrl);
        }
      })
      .catch(() => {});

    return () => {
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [video?.id, isOffline]);

  if (!video) return null;
  const playUrl = offlineSrc || video.url;
  const isDrive = !offlineSrc && Boolean(extractDriveId(playUrl));
  const isYouTube = !offlineSrc && (playUrl?.includes('youtube.com/embed') || playUrl?.includes('youtu.be'));
  const embedUrl = isDrive ? getDrivePreviewUrl(playUrl) : playUrl;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-6 animate-fade-in">
      <div className="w-full max-w-3xl rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="text-sm font-bold truncate">{video.title}</span>
            {video.is3D && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-600 text-white inline-flex items-center gap-1 shrink-0">
                <Sparkles className="w-2.5 h-2.5" /> 3D
              </span>
            )}
            {offlineSrc && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white inline-flex items-center gap-1 shrink-0">
                <WifiOff className="w-2.5 h-2.5" /> Offline Ready
              </span>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-red-500 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="aspect-video bg-black relative">
          {isYouTube || isDrive ? (
            <iframe
              src={embedUrl}
              title={video.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              key={playUrl}
              src={playUrl}
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              className="w-full h-full"
            />
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">{video.category} • {video.author}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{video.views} views • {video.duration}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleFav(video.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isFav
                    ? 'bg-pink-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                {isFav ? 'Favorited' : 'Favorite'}
              </button>
              <button
                disabled={isDownloading}
                onClick={() => onDownloadOffline(video)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isOffline
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60'
                }`}
              >
                {isOffline ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                {isDownloading ? 'Downloading...' : isOffline ? 'Downloaded in App' : 'Download Offline'}
              </button>
            </div>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {video.description}
          </p>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
            * Downloaded video bytes stay locked inside Traffic Rakshak Offline Vault only.
          </p>
        </div>
      </div>
    </div>
  );
}
