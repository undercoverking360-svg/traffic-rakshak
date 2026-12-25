import React, { useEffect, useState } from 'react';
import { X, Map, Download, Check, Navigation, Trash2, Search } from 'lucide-react';
import { getAllOfflineMaps, saveOfflineMapPack, deleteOfflineMapPack } from '../lib/offlineVault.js';

export default function OfflineMapsModal({ states, onClose, onNotify }) {
  const [downloaded, setDownloaded] = useState({});
  const [activeState, setActiveState] = useState(null);
  const [search, setSearch] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [routeResult, setRouteResult] = useState('');

  useEffect(() => {
    getAllOfflineMaps().then((packs) => {
      const mapObj = {};
      packs.forEach((p) => { mapObj[p.stateCode] = p; });
      setDownloaded(mapObj);
    });
  }, []);

  const handleDownload = async (st) => {
    await saveOfflineMapPack({ ...st, cachedRoutes: st.highways });
    setDownloaded((prev) => ({ ...prev, [st.stateCode]: st }));
    onNotify?.(`${st.name} offline map (${st.sizeMB} MB) saved in app vault!`);
  };

  const handleRemove = async (code) => {
    await deleteOfflineMapPack(code);
    setDownloaded((prev) => {
      const copy = { ...prev };
      delete copy[code];
      return copy;
    });
    if (activeState?.stateCode === code) setActiveState(null);
  };

  const handleNavigate = (e) => {
    e.preventDefault();
    if (!fromCity || !toCity) return;
    setRouteResult(
      `Offline route locked via ${activeState.highways[0] || 'State Highway'}: ${fromCity} → ${toCity}. Follow lane discipline, speed limits & offline safety checkpoints.`
    );
  };

  const filtered = states.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.stateCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-700 to-cyan-700 text-white">
          <div className="flex items-center gap-2.5">
            <Map className="w-6 h-6" />
            <div>
              <h3 className="font-extrabold text-base">State-Wise Offline India Maps</h3>
              <p className="text-[11px] text-cyan-100">Download your state pack & navigate every district offline</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeState ? (
            <div className="space-y-4 animate-slide-up">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-lg">{activeState.name} ({activeState.stateCode})</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">● Offline Pack Ready for Navigation</p>
                </div>
                <button
                  onClick={() => { setActiveState(null); setRouteResult(''); }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                >
                  ← All States
                </button>
              </div>

              {/* Offline Vector Map Preview */}
              <div className="relative h-48 rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden p-4 flex flex-col justify-between">
                <svg viewBox="0 0 400 160" className="absolute inset-0 w-full h-full opacity-80">
                  <path d="M20 130 Q120 40 200 90 T380 35" stroke="#38bdf8" strokeWidth="4" fill="none" strokeDasharray="10 6" className="animate-road-dash" />
                  <path d="M60 20 Q180 120 340 130" stroke="#facc15" strokeWidth="2.5" fill="none" opacity="0.65" />
                  {activeState.cities.slice(0, 5).map((city, i) => {
                    const x = 55 + i * 72;
                    const y = i % 2 === 0 ? 75 : 108;
                    return (
                      <g key={city}>
                        <circle cx={x} cy={y} r="6" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                        <text x={x} y={y - 12} textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">{city}</text>
                      </g>
                    );
                  })}
                </svg>
                <span className="relative z-10 self-start px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold">
                  OFFLINE VECTOR MODE
                </span>
                <div className="relative z-10 flex flex-wrap gap-1.5">
                  {activeState.highways.map((hw) => (
                    <span key={hw} className="px-2 py-0.5 rounded bg-white/15 text-white text-[10px] font-semibold">
                      {hw}
                    </span>
                  ))}
                </div>
              </div>

              <form onSubmit={handleNavigate} className="grid sm:grid-cols-3 gap-2">
                <select
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  required
                  className="px-3 py-2 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="">Start City</option>
                  {activeState.cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  required
                  className="px-3 py-2 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <option value="">Destination City</option>
                  {activeState.cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
                >
                  <Navigation className="w-4 h-4" /> Navigate
                </button>
              </form>

              {routeResult && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
                  {routeResult}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search state (e.g. Uttar Pradesh, Maharashtra, DL)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {filtered.map((st) => {
                  const isSaved = Boolean(downloaded[st.stateCode]);
                  return (
                    <div
                      key={st.stateCode}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-black">{st.stateCode}</span>
                          <h5 className="font-bold text-sm truncate">{st.name}</h5>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{st.sizeMB} MB • {st.cities.length} hubs • {st.highways.length} highways</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isSaved ? (
                          <>
                            <button
                              onClick={() => setActiveState(st)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Open
                            </button>
                            <button
                              onClick={() => handleRemove(st.stateCode)}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleDownload(st)}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" /> Get
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
