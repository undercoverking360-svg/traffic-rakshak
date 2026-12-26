import React, { useEffect, useState } from 'react';
import { X, BookOpen, ChevronLeft, ChevronRight, Heart, Download, Check, ExternalLink, FileText, WifiOff } from 'lucide-react';
import { getOfflineAssetById } from '../lib/offlineVault.js';
import LocalPdfViewer from './LocalPdfViewer.jsx';
import { extractDriveId, getDrivePreviewUrl } from '../lib/driveUtils.js';

export default function BookReaderModal({ book, isFav, isOffline, isDownloading, onToggleFav, onDownloadOffline, onClose }) {
  const [pageIdx, setPageIdx] = useState(0);
  const [fontSize, setFontSize] = useState(15);
  const [viewMode, setViewMode] = useState(() => (book?.pdfUrl ? 'pdf' : 'book'));
  const [offlinePdfUrl, setOfflinePdfUrl] = useState('');

  useEffect(() => {
    let objUrl = '';
    setOfflinePdfUrl('');
    if (!book?.id) return;

    getOfflineAssetById(book.id)
      .then((asset) => {
        if (asset?.blob instanceof Blob) {
          objUrl = URL.createObjectURL(asset.blob);
          setOfflinePdfUrl(objUrl);
        }
      })
      .catch(() => {});

    return () => {
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [book?.id, isOffline]);

  if (!book) return null;
  const pages = book.pages || [];
  const current = pages[pageIdx] || {
    chapter: 'PDF Document',
    title: book.title,
    hindi: book.subtitle || '',
    content: book.description || 'Full PDF loaded in PDF Viewer tab.',
    tip: 'Use Download Offline to keep this book inside Traffic Rakshak Vault.',
  };

  const embeddedPdfSrc = book.pdfUrl
    ? extractDriveId(book.pdfUrl)
      ? getDrivePreviewUrl(book.pdfUrl)
      : `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(book.pdfUrl)}`
    : '';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-2 sm:p-5 animate-fade-in">
      <div className="w-full max-w-4xl h-[92vh] flex flex-col rounded-2xl overflow-hidden bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-700 shadow-2xl">
        {/* Book Reader Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base truncate">{book.title}</h3>
                {offlinePdfUrl && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center gap-1 shrink-0">
                    <WifiOff className="w-2.5 h-2.5" /> Offline
                  </span>
                )}
              </div>
              <p className="text-[11px] text-blue-200 truncate">{book.author} • {book.pdfUrl ? 'Full PDF + Book Mode' : 'Book Mode Reader'}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(book.pdfUrl || offlinePdfUrl) && (
              <div className="flex rounded-lg bg-white/10 p-0.5 mr-1">
                <button
                  onClick={() => setViewMode('pdf')}
                  className={`px-2 py-1 rounded text-[11px] font-bold ${viewMode === 'pdf' ? 'bg-white text-slate-900' : 'text-white'}`}
                >
                  PDF
                </button>
                <button
                  onClick={() => setViewMode('book')}
                  className={`px-2 py-1 rounded text-[11px] font-bold ${viewMode === 'book' ? 'bg-white text-slate-900' : 'text-white'}`}
                >
                  Book
                </button>
              </div>
            )}
            {viewMode === 'book' && (
              <>
                <button onClick={() => setFontSize((s) => Math.max(13, s - 1))} className="px-2 py-1 text-xs rounded-lg bg-white/10 hover:bg-white/20">A-</button>
                <button onClick={() => setFontSize((s) => Math.min(20, s + 1))} className="px-2 py-1 text-xs rounded-lg bg-white/10 hover:bg-white/20">A+</button>
              </>
            )}
            <button
              onClick={() => onToggleFav(book.id)}
              className={`p-2 rounded-lg transition ${isFav ? 'bg-pink-500 text-white' : 'bg-white/10 hover:bg-white/20'}`}
              title="Favorite PDF"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button
              disabled={isDownloading}
              onClick={() => onDownloadOffline(book)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                isOffline ? 'bg-emerald-500 text-white' : 'bg-white/15 hover:bg-white/25'
              }`}
              title={isOffline ? 'Downloaded Offline in App' : 'Download Offline into App'}
            >
              {isOffline ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span className="hidden sm:inline">{isDownloading ? '...' : isOffline ? 'Saved' : 'Download'}</span>
            </button>
            <button onClick={onClose} className="p-2 rounded-lg bg-white/10 hover:bg-red-500/80 transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Offline LocalPdfViewer OR Hosted PDF Viewer OR Book Spread */}
        {viewMode === 'pdf' && offlinePdfUrl ? (
          <div className="flex-1 flex flex-col overflow-hidden bg-zinc-950">
            <LocalPdfViewer dataUrl={offlinePdfUrl} />
          </div>
        ) : viewMode === 'pdf' && book.pdfUrl ? (
          <div className="flex-1 flex flex-col bg-slate-950">
            <iframe
              src={embeddedPdfSrc}
              title={book.title}
              className="w-full flex-1 border-0 bg-white"
            />
            <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-amber-400" /> Hosted Full PDF Viewer</span>
              <a
                href={book.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-blue-400 hover:underline"
              >
                Open Raw PDF <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex items-center justify-center bg-amber-100/60 dark:bg-slate-950/60">
              <div
                key={pageIdx}
                className="animate-book-flip w-full max-w-2xl rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-slate-700 book-page-shadow p-6 sm:p-10 relative"
              >
                <div className="hidden sm:block absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-r from-amber-300/40 dark:from-black/50 to-transparent rounded-l-xl" />

                <div className="flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-3">
                  <span>{current.chapter}</span>
                  <span>Page {pageIdx + 1} of {Math.max(pages.length, 1)}</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {current.title}
                </h2>
                {current.hindi && (
                  <p className="text-sm font-semibold text-amber-700 dark:text-amber-400 mt-1">{current.hindi}</p>
                )}

                <hr className="my-5 border-slate-200 dark:border-slate-800" />

                <p className="text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line" style={{ fontSize: `${fontSize}px` }}>
                  {current.content}
                </p>

                {current.tip && (
                  <div className="mt-6 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border-l-4 border-blue-600">
                    <p className="text-xs font-bold text-blue-700 dark:text-blue-300 uppercase mb-1">Safety Takeaway</p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{current.tip}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
              <button
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 text-sm font-semibold"
              >
                <ChevronLeft className="w-4 h-4" /> Prev Page
              </button>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[160px] sm:max-w-xs">
                {pages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPageIdx(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition shrink-0 ${idx === pageIdx ? 'bg-blue-600 w-6' : 'bg-slate-300 dark:bg-slate-700'}`}
                  />
                ))}
              </div>
              <button
                disabled={pageIdx >= Math.max(pages.length - 1, 0)}
                onClick={() => setPageIdx((p) => Math.min(pages.length - 1, p + 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white disabled:opacity-40 hover:bg-blue-700 text-sm font-semibold"
              >
                Next Page <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
