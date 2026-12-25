import React, { useState } from 'react';
import { X, Copy, Check, Heart, Smartphone, ShieldCheck } from 'lucide-react';
import { UPI_ID } from '../data/seedData.js';

export default function DonateModal({ onClose }) {
  const [copied, setCopied] = useState(false);
  const upiLink = `upi://pay?pa=${UPI_ID}&pn=Traffic%20Rakshak&cu=INR&tn=Support%20Developer%20Maintenance`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg bg-white/20 hover:bg-white/30"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Support Developer</h3>
              <p className="text-xs text-orange-100">Help maintain Traffic Rakshak servers & free maps</p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4 text-center">
          {/* Dynamic UPI QR */}
          <div className="mx-auto w-44 h-44 rounded-2xl bg-white p-2.5 border border-slate-200 shadow-sm flex items-center justify-center">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`}
              alt="UPI QR Code"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Official UPI ID
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <span className="font-mono font-bold text-sm text-slate-900 dark:text-white truncate">
                {UPI_ID}
              </span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <a
            href={upiLink}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition"
          >
            <Smartphone className="w-4 h-4" />
            Pay via Any UPI App (PhonePe / GPay / Paytm)
          </a>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            100% voluntary contribution for site maintenance
          </p>
        </div>
      </div>
    </div>
  );
}
