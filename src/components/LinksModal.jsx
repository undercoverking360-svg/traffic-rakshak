import React from 'react';
import { X, ExternalLink, Landmark } from 'lucide-react';
import { IMPORTANT_TRAFFIC_LINKS } from '../data/seedData.js';

export default function LinksModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg max-h-[85vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-indigo-700 to-purple-700 text-white">
          <div className="flex items-center gap-2.5">
            <Landmark className="w-5 h-5" />
            <div>
              <h3 className="font-extrabold text-base">Traffic Important Links</h3>
              <p className="text-[11px] text-indigo-100">Official Government Apply & Verification Portals</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {IMPORTANT_TRAFFIC_LINKS.map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {item.title}
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-500 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
