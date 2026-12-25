import React, { useEffect, useState, useCallback } from 'react';
import { Volume2, VolumeX, ShieldCheck } from 'lucide-react';

const AWARENESS_QUOTES = [
  { hi: 'सड़क सुरक्षा — जीवन रक्षा', en: 'Wear Helmet • Buckle Up • Save Lives' },
  { hi: 'सावधानी हटी, दुर्घटना घटी', en: 'Speed Thrills, But Patience Protects' },
  { hi: 'घर पर कोई आपका इंतज़ार कर रहा है', en: 'Drive Smart. Be a Traffic Rakshak.' },
];

/**
 * Plays a gentle, premium 3-note awareness chime via Web Audio API (no external MP3 required).
 */
function playAwarenessTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5 calm rising chord
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.6);
    });
    return true;
  } catch {
    return false;
  }
}

export default function SplashScreen({ onFinish }) {
  const [quote] = useState(() => AWARENESS_QUOTES[Math.floor(Math.random() * AWARENESS_QUOTES.length)]);
  const [muted, setMuted] = useState(false);
  const [exiting, setExiting] = useState(false);

  const handlePlayTone = useCallback(() => {
    setMuted(false);
    playAwarenessTone();
  }, []);

  useEffect(() => {
    // Try playing tone automatically (may be muted by strict browser autoplay policies until tap)
    playAwarenessTone();

    const exitTimer = setTimeout(() => setExiting(true), 2400);
    const doneTimer = setTimeout(() => onFinish?.(), 2950);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black text-white transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle monochrome animated rings */}
      <div className="relative flex items-center justify-center">
        <div className="absolute w-52 h-52 rounded-full border border-white/15 animate-ping" />
        <div className="absolute w-40 h-40 rounded-full border border-white/25 animate-pulse" />
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden shadow-2xl shadow-white/10 animate-float-slow">
          <img src="./icon.svg" alt="Traffic Rakshak Logo" className="w-full h-full object-contain" />
        </div>
      </div>

      {/* Brand Typography */}
      <div className="mt-7 text-center px-6 space-y-2 animate-slide-up">
        <h1 className="text-3xl sm:text-4xl font-black tracking-[0.14em] uppercase text-white">
          Traffic Rakshak
        </h1>
        <p className="text-sm sm:text-base font-bold text-zinc-200 tracking-wide">
          {quote.hi}
        </p>
        <p className="text-[11px] sm:text-xs font-semibold tracking-widest uppercase text-zinc-400">
          {quote.en}
        </p>
      </div>

      {/* Awareness progress bar */}
      <div className="mt-8 w-48 h-1 rounded-full bg-zinc-800 overflow-hidden">
        <div className="h-full bg-white rounded-full animate-[splashProgress_2.4s_ease-in-out_forwards]" />
      </div>

      {/* Sound & Skip Controls */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-3 px-6">
        <button
          type="button"
          onClick={handlePlayTone}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          Play Awareness Tone
        </button>
        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white text-black hover:bg-zinc-200 text-xs font-bold transition"
        >
          <ShieldCheck className="w-3.5 h-3.5" /> Enter
        </button>
      </div>
    </div>
  );
}
