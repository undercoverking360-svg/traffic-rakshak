import React, { useEffect, useState, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Map as MapIcon, Download, Check, Navigation, Trash2, Search, Crosshair, FileText, ExternalLink } from 'lucide-react';
import { getAllOfflineMaps, saveOfflineMapPack, deleteOfflineMapPack } from '../lib/offlineVault.js';
import { extractDriveId, getDrivePreviewUrl } from '../lib/driveUtils.js';

// Real geographic coordinates (lat, lng) for Indian States & major hubs
const STATE_COORDS = {
  UP: { center: [26.8467, 80.9462], zoom: 6, hubs: { Lucknow: [26.8467, 80.9462], Varanasi: [25.3176, 82.9739], Mirzapur: [25.1337, 82.5644], Prayagraj: [25.4358, 81.8463], Kanpur: [26.4499, 80.3319], Agra: [27.1767, 78.0081], Noida: [28.5355, 77.3910] } },
  MH: { center: [19.7515, 75.7139], zoom: 6, hubs: { Mumbai: [19.0760, 72.8777], Pune: [18.5204, 73.8567], Nagpur: [21.1458, 79.0882], Nashik: [19.9975, 73.7898], Aurangabad: [19.8762, 75.3433] } },
  DL: { center: [28.6139, 77.2090], zoom: 10, hubs: { 'New Delhi': [28.6139, 77.2090], Noida: [28.5355, 77.3910], Gurugram: [28.4595, 77.0266], Ghaziabad: [28.6692, 77.4538], Faridabad: [28.4089, 77.3178] } },
  BR: { center: [25.5941, 85.1376], zoom: 7, hubs: { Patna: [25.5941, 85.1376], Gaya: [24.7914, 85.0002], Muzaffarpur: [26.1197, 85.3910], Bhagalpur: [25.2425, 86.9842], Darbhanga: [26.1542, 85.8918] } },
  RJ: { center: [26.9124, 75.7873], zoom: 6, hubs: { Jaipur: [26.9124, 75.7873], Udaipur: [24.5854, 73.7125], Jodhpur: [26.2389, 73.0243], Kota: [25.2138, 75.8648], Ajmer: [26.4499, 74.6399] } },
  MP: { center: [23.2599, 77.4126], zoom: 6, hubs: { Bhopal: [23.2599, 77.4126], Indore: [22.7196, 75.8577], Jabalpur: [23.1815, 79.9864], Gwalior: [26.2183, 78.1828], Ujjain: [23.1765, 75.7885] } },
  GJ: { center: [23.0225, 72.5714], zoom: 6, hubs: { Ahmedabad: [23.0225, 72.5714], Surat: [21.1702, 72.8311], Vadodara: [22.3072, 73.1812], Rajkot: [22.3039, 70.8022], Gandhinagar: [23.2156, 72.6369] } },
  TN: { center: [11.1271, 78.6569], zoom: 6, hubs: { Chennai: [13.0827, 80.2707], Coimbatore: [11.0168, 76.9558], Madurai: [9.9252, 78.1198], Trichy: [10.7905, 78.7047], Salem: [11.6643, 78.1460] } },
  KA: { center: [15.3173, 75.7139], zoom: 6, hubs: { Bengaluru: [12.9716, 77.5946], Mysuru: [12.2958, 76.6394], Mangaluru: [12.9141, 74.8560], Hubballi: [15.3647, 75.1240], Belagavi: [15.8497, 74.4977] } },
  WB: { center: [22.9868, 87.8550], zoom: 6, hubs: { Kolkata: [22.5726, 88.3639], Siliguri: [26.7271, 88.3953], Durgapur: [23.5204, 87.3119], Asansol: [23.6739, 86.9524], Howrah: [22.5958, 88.2636] } },
  HR: { center: [29.0588, 76.0856], zoom: 7, hubs: { Gurugram: [28.4595, 77.0266], Faridabad: [28.4089, 77.3178], Panipat: [29.3909, 76.9635], Ambala: [30.3782, 76.7767], Hisar: [29.1492, 75.7217] } },
  PB: { center: [31.1471, 75.3412], zoom: 7, hubs: { Chandigarh: [30.7333, 76.7794], Ludhiana: [30.9010, 75.8573], Amritsar: [31.6340, 74.8723], Jalandhar: [31.3260, 75.5762], Patiala: [30.3398, 76.3869] } },
};

function latLngToTile(lat, lon, zoom) {
  const x = Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
  const y = Math.floor(
    ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) *
      Math.pow(2, zoom)
  );
  return { x, y };
}

function haversineKm([lat1, lon1], [lat2, lon2]) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export default function OfflineMapsModal({ states, onClose, onNotify }) {
  const [downloaded, setDownloaded] = useState({});
  const [activeState, setActiveState] = useState(null);
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'pdf'
  const [downloadingCode, setDownloadingCode] = useState('');
  const [search, setSearch] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [routeResult, setRouteResult] = useState('');

  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const routeLayerRef = useRef(null);

  useEffect(() => {
    getAllOfflineMaps().then((packs) => {
      const mapObj = {};
      packs.forEach((p) => { mapObj[p.stateCode] = p; });
      setDownloaded(mapObj);
    });
  }, []);

  // Initialize Real Leaflet Map whenever activeState changes and viewMode === 'map'
  useEffect(() => {
    if (!activeState || viewMode !== 'map' || !mapContainerRef.current) return;

    const geo = STATE_COORDS[activeState.stateCode] || { center: [22.9734, 78.6569], zoom: 5, hubs: {} };
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const map = L.map(mapContainerRef.current, { zoomControl: true }).setView(geo.center, geo.zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    // Add real city pins
    Object.entries(geo.hubs).forEach(([cityName, coords]) => {
      L.circleMarker(coords, {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: '#2563eb',
        fillOpacity: 1,
      })
        .bindPopup(`<b>${cityName}</b><br/>${activeState.name}`)
        .addTo(map);
    });

    routeLayerRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, [activeState, viewMode]);

  const handleDownload = async (st) => {
    setDownloadingCode(st.stateCode);
    try {
      // Cache real OSM tiles around the state's center & key cities inside CacheStorage
      if ('caches' in window) {
        const cache = await caches.open('traffic-rakshak-maps');
        const geo = STATE_COORDS[st.stateCode] || { center: [22.9734, 78.6569], zoom: 6, hubs: {} };
        const [cLat, cLon] = geo.center;
        const urls = [];
        for (const z of [6, 7, 8]) {
          const { x, y } = latLngToTile(cLat, cLon, z);
          for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
              urls.push(`https://a.tile.openstreetmap.org/${z}/${x + dx}/${y + dy}.png`);
            }
          }
        }
        await Promise.allSettled(
          urls.map((u) => fetch(u, { mode: 'cors' }).then((r) => (r.ok ? cache.put(u, r) : null)))
        );
      }
      await saveOfflineMapPack({ ...st, cachedRoutes: st.highways });
      setDownloaded((prev) => ({ ...prev, [st.stateCode]: st }));
      onNotify?.(`${st.name} real map tiles & pack saved offline!`);
    } finally {
      setDownloadingCode('');
    }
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

  const handleLocateMe = () => {
    if (!navigator.geolocation || !leafletMapRef.current) {
      onNotify?.('GPS not available.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        leafletMapRef.current.setView(coords, 12);
        L.circleMarker(coords, {
          radius: 8,
          color: '#ffffff',
          weight: 2,
          fillColor: '#10b981',
          fillOpacity: 1,
        })
          .bindPopup('<b>You are here (Live GPS)</b>')
          .addTo(routeLayerRef.current)
          .openPopup();
      },
      () => onNotify?.('Please allow Location permission in App Permissions.')
    );
  };

  const handleNavigate = (e) => {
    e.preventDefault();
    if (!fromCity || !toCity) return;
    const geo = STATE_COORDS[activeState.stateCode];
    const p1 = geo?.hubs?.[fromCity];
    const p2 = geo?.hubs?.[toCity];

    if (p1 && p2 && leafletMapRef.current && routeLayerRef.current) {
      routeLayerRef.current.clearLayers();
      const line = L.polyline([p1, p2], { color: '#ef4444', weight: 4, dashArray: '8 6' }).addTo(routeLayerRef.current);
      leafletMapRef.current.fitBounds(line.getBounds(), { padding: [30, 30] });
      const km = haversineKm(p1, p2);
      setRouteResult(`Route: ${fromCity} → ${toCity} (~${km} km straight / ~${Math.round(km * 1.25)} km road via ${activeState.highways[0] || 'Highway'})`);
    } else {
      setRouteResult(`Offline route ready via ${activeState.highways[0] || 'State Highway'}: ${fromCity} → ${toCity}.`);
    }
  };

  const filtered = states.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.stateCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-2 sm:p-5 animate-fade-in">
      <div className="w-full max-w-4xl h-[92vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-blue-700 to-cyan-700 text-white">
          <div className="flex items-center gap-2.5">
            <MapIcon className="w-5 h-5" />
            <div>
              <h3 className="font-extrabold text-base">Real India Maps & Offline State PDFs</h3>
              <p className="text-[11px] text-cyan-100">Interactive OpenStreetMap + Cached Offline Tiles + State Map PDFs</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeState ? (
            <div className="space-y-3.5 flex flex-col h-full">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-lg">{activeState.name} ({activeState.stateCode})</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">● Real Interactive Map & Offline Pack Ready</p>
                </div>
                <div className="flex items-center gap-2">
                  {activeState.mapPackUrl && (
                    <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                      <button
                        onClick={() => setViewMode('map')}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${viewMode === 'map' ? 'bg-blue-600 text-white' : ''}`}
                      >
                        Interactive Map
                      </button>
                      <button
                        onClick={() => setViewMode('pdf')}
                        className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 ${viewMode === 'pdf' ? 'bg-blue-600 text-white' : ''}`}
                      >
                        <FileText className="w-3 h-3" /> Map PDF
                      </button>
                    </div>
                  )}
                  <button
                    onClick={handleLocateMe}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Crosshair className="w-3.5 h-3.5" /> GPS
                  </button>
                  <button
                    onClick={() => { setActiveState(null); setRouteResult(''); setViewMode('map'); }}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                  >
                    ← All States
                  </button>
                </div>
              </div>

              {viewMode === 'pdf' && activeState.mapPackUrl ? (
                <div className="flex-1 min-h-[340px] flex flex-col rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
                  <iframe
                    src={
                      extractDriveId(activeState.mapPackUrl)
                        ? getDrivePreviewUrl(activeState.mapPackUrl)
                        : activeState.mapPackUrl.toLowerCase().endsWith('.pdf')
                        ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(activeState.mapPackUrl)}`
                        : activeState.mapPackUrl
                    }
                    title={`${activeState.name} Full Map`}
                    className="w-full flex-1 bg-white border-0"
                  />
                  <div className="px-3 py-2 bg-slate-900 text-xs flex justify-between items-center text-slate-300">
                    <span>Full State Map File</span>
                    <a href={activeState.mapPackUrl} target="_blank" rel="noreferrer" className="text-blue-400 font-bold inline-flex items-center gap-1">
                      Open Original <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <>
                  {/* REAL Leaflet Interactive Map */}
                  <div
                    ref={mapContainerRef}
                    className="w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700 z-10"
                  />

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
                      <Navigation className="w-4 h-4" /> Plot Route
                    </button>
                  </form>

                  {routeResult && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
                      {routeResult}
                    </div>
                  )}
                </>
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
                  const isBusy = downloadingCode === st.stateCode;
                  return (
                    <div
                      key={st.stateCode}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-black">{st.stateCode}</span>
                          <h5 className="font-bold text-sm truncate">{st.name}</h5>
                          {st.mapPackUrl && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[9px] font-bold">PDF</span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{st.sizeMB} MB • {st.cities.length} hubs • {st.highways.length} highways</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => setActiveState(st)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-xs font-bold"
                        >
                          Open
                        </button>
                        {isSaved ? (
                          <button
                            onClick={() => handleRemove(st.stateCode)}
                            className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-red-600 transition"
                            title="Cached Offline (Tap to remove)"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            disabled={isBusy}
                            onClick={() => handleDownload(st)}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" /> {isBusy ? '...' : 'Save'}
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
