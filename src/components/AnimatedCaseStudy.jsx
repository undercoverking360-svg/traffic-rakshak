import React from 'react';

export default function AnimatedCaseStudy({ type }) {
  return (
    <div className="relative w-full h-36 rounded-xl overflow-hidden bg-slate-900 border border-slate-700/60 flex items-center justify-center">
      <svg viewBox="0 0 360 120" className="w-full h-full">
        {/* Background Sky / Road */}
        <rect width="360" height="120" fill="#0f172a" />
        <rect x="0" y="42" width="360" height="52" fill="#1e293b" />
        <line
          x1="0"
          y1="68"
          x2="360"
          y2="68"
          stroke="#facc15"
          strokeWidth="3"
          strokeDasharray="16 14"
          className="animate-road-dash"
        />

        {type === 'fog-collision' && (
          <>
            {/* Fog overlay bands */}
            <rect x="0" y="0" width="360" height="120" fill="#cbd5e1" opacity="0.16" />
            <g className="animate-car-move">
              <rect x="65" y="48" width="54" height="22" rx="6" fill="#3b82f6" />
              <circle cx="119" cy="54" r="3" fill="#fef08a" />
              <circle cx="119" cy="64" r="3" fill="#fef08a" />
            </g>
            <rect x="195" y="48" width="54" height="22" rx="6" fill="#ef4444" />
            <circle cx="195" cy="54" r="4" fill="#ef4444" className="animate-pulse" />
            <text x="180" y="24" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="700">
              FOG CASE STUDY: KEEP 6-SEC DISTANCE
            </text>
          </>
        )}

        {type === 'ghat-brake' && (
          <>
            <path d="M0 30 L360 95 L360 120 L0 120 Z" fill="#334155" />
            <g className="animate-car-move">
              <rect x="115" y="46" width="56" height="24" rx="6" fill="#f97316" transform="rotate(10 140 58)" />
              <text x="145" y="40" textAnchor="middle" fill="#fb923c" fontSize="9" fontWeight="700">2nd GEAR</text>
            </g>
            <text x="180" y="22" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="700">
              GHAT DESCENT: USE ENGINE BRAKING
            </text>
          </>
        )}

        {type === 'intersection-t' && (
          <>
            <rect x="152" y="0" width="56" height="120" fill="#1e293b" />
            <circle cx="180" cy="68" r="14" fill="#ef4444" opacity="0.28" className="animate-pulse" />
            <g className="animate-car-move">
              <rect x="92" y="56" width="46" height="20" rx="5" fill="#10b981" />
            </g>
            <rect x="169" y="16" width="22" height="36" rx="5" fill="#ef4444" />
            <text x="180" y="110" textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="700">
              AMBER = STOP SAFELY, DO NOT ACCELERATE
            </text>
          </>
        )}

        {type === 'helmet-shield' && (
          <>
            <circle cx="180" cy="60" r="32" fill="#10b981" opacity="0.2" className="animate-pulse-ring" />
            <circle cx="180" cy="60" r="20" fill="#10b981" />
            <text x="180" y="65" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">ISI ✓</text>
            <text x="180" y="108" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
              SAFETY DRIVE: 70% HEAD INJURY REDUCTION
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
