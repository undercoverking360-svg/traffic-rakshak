import React from 'react';

export default function SymbolSvg({ code, size = 84 }) {
  const s = size;

  switch (code) {
    case 'STOP':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="30,6 70,6 94,30 94,70 70,94 30,94 6,70 6,30" fill="#dc2626" stroke="#ffffff" strokeWidth="5" />
          <text x="50" y="57" textAnchor="middle" fill="#ffffff" fontWeight="900" fontSize="22" fontFamily="Inter, sans-serif">STOP</text>
        </svg>
      );
    case 'GIVE_WAY':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,90 8,16 92,16" fill="#ffffff" stroke="#dc2626" strokeWidth="10" strokeLinejoin="round" />
          <text x="50" y="42" textAnchor="middle" fill="#0f172a" fontWeight="800" fontSize="11">GIVE</text>
          <text x="50" y="55" textAnchor="middle" fill="#0f172a" fontWeight="800" fontSize="11">WAY</text>
        </svg>
      );
    case 'NO_ENTRY':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="#dc2626" stroke="#ffffff" strokeWidth="4" />
          <rect x="18" y="41" width="64" height="18" rx="4" fill="#ffffff" />
        </svg>
      );
    case 'NO_UTURN':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="43" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
          <path d="M36 72 V44 A14 14 0 0 1 64 44 V66" fill="none" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
          <polygon points="56,58 72,58 64,74" fill="#0f172a" />
          <line x1="20" y1="20" x2="80" y2="80" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />
        </svg>
      );
    case 'NO_HORN':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="43" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
          <path d="M26 52 H44 L64 36 V66 L44 54 H26 Z" fill="#0f172a" />
          <path d="M70 43 Q77 50 70 58" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <line x1="20" y1="20" x2="80" y2="80" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />
        </svg>
      );
    case 'SPEED_40':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="43" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
          <text x="50" y="61" textAnchor="middle" fill="#0f172a" fontWeight="900" fontSize="34">40</text>
        </svg>
      );
    case 'NO_PARK':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="43" fill="#1d4ed8" stroke="#dc2626" strokeWidth="10" />
          <text x="50" y="63" textAnchor="middle" fill="#ffffff" fontWeight="900" fontSize="42">P</text>
          <line x1="22" y1="22" x2="78" y2="78" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" />
        </svg>
      );
    case 'SCHOOL':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,10 92,86 8,86" fill="#fef08a" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
          <circle cx="44" cy="48" r="5" fill="#0f172a" />
          <path d="M44 54 V70 M38 62 H50 M44 70 L39 80 M44 70 L49 80" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="59" cy="53" r="4" fill="#0f172a" />
          <path d="M59 58 V71 M54 64 H64 M59 71 L55 80 M59 71 L63 80" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'PEDESTRIAN':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,10 92,86 8,86" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
          <circle cx="50" cy="40" r="5" fill="#0f172a" />
          <path d="M50 46 V64 M40 54 H60 M50 64 L42 74 M50 64 L58 74" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <rect x="28" y="76" width="8" height="4" fill="#0f172a" />
          <rect x="40" y="76" width="8" height="4" fill="#0f172a" />
          <rect x="52" y="76" width="8" height="4" fill="#0f172a" />
          <rect x="64" y="76" width="8" height="4" fill="#0f172a" />
        </svg>
      );
    case 'SPEED_BREAKER':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,10 92,86 8,86" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
          <path d="M24 74 Q50 38 76 74 Z" fill="#0f172a" />
        </svg>
      );
    case 'SHARP_LEFT':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,10 92,86 8,86" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
          <path d="M58 76 V52 H36" fill="none" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="40,42 26,52 40,62" fill="#0f172a" />
        </svg>
      );
    case 'SLIPPERY':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <polygon points="50,10 92,86 8,86" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
          <rect x="34" y="46" width="32" height="14" rx="4" fill="#0f172a" transform="rotate(-12 50 53)" />
          <path d="M32 68 Q40 62 46 72 Q54 78 62 66" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'HOSPITAL':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="14" fill="#2563eb" stroke="#ffffff" strokeWidth="4" />
          <rect x="20" y="20" width="60" height="60" rx="8" fill="#ffffff" />
          <rect x="42" y="29" width="16" height="42" fill="#dc2626" rx="2" />
          <rect x="29" y="42" width="42" height="16" fill="#dc2626" rx="2" />
        </svg>
      );
    case 'PETROL':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="14" fill="#2563eb" stroke="#ffffff" strokeWidth="4" />
          <rect x="22" y="20" width="56" height="60" rx="8" fill="#ffffff" />
          <rect x="33" y="32" width="24" height="36" rx="3" fill="#0f172a" />
          <rect x="37" y="37" width="16" height="12" fill="#38bdf8" />
          <path d="M57 38 H66 V62 Q66 68 61 68" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'PARKING':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="14" fill="#2563eb" stroke="#ffffff" strokeWidth="4" />
          <text x="50" y="68" textAnchor="middle" fill="#ffffff" fontWeight="900" fontSize="54">P</text>
        </svg>
      );
    case 'FIRST_AID':
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <rect x="8" y="8" width="84" height="84" rx="14" fill="#059669" stroke="#ffffff" strokeWidth="4" />
          <rect x="42" y="24" width="16" height="52" fill="#ffffff" rx="3" />
          <rect x="24" y="42" width="52" height="16" fill="#ffffff" rx="3" />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="#1d4ed8" stroke="#ffffff" strokeWidth="5" />
          <text x="50" y="57" textAnchor="middle" fill="#ffffff" fontWeight="800" fontSize="22">!</text>
        </svg>
      );
  }
}
