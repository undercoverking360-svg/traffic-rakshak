import React, { useState } from 'react';
import {
  X, Search, Car, AlertTriangle, CheckCircle2, ExternalLink, MapPin,
  Copy, Check, Calendar, IndianRupee, ShieldCheck, Loader2, Server
} from 'lucide-react';
import { RTO_STATE_MAP, RTO_CITY_SAMPLE } from '../data/seedData.js';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

function parseIndianPlate(raw) {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length < 6) return null;

  // Detect Bharat (BH) Series e.g. 22BH1234AA vs Standard State e.g. UP63AB1234
  const isBH = /^\d{2}BH/.test(clean);
  const stateCode = isBH ? 'BH' : clean.slice(0, 2);
  const rtoPrefix = isBH ? 'BH' : clean.slice(0, 4);
  const stateName = RTO_STATE_MAP[stateCode] || 'India (Recognized RTO)';
  const rtoOffice = isBH
    ? `Bharat Series (All-India Transferable • Reg Year 20${clean.slice(0, 2)})`
    : RTO_CITY_SAMPLE[rtoPrefix] || `${stateName} RTO (${rtoPrefix})`;

  return {
    regNo: clean,
    isBH,
    stateCode,
    rtoPrefix,
    stateName,
    rtoOffice,
  };
}

export default function VehicleCheckModal({ onClose }) {
  const [plate, setPlate] = useState('');
  const [rtoInfo, setRtoInfo] = useState(null);
  const [liveData, setLiveData] = useState(null); // Genuine API payload when backend Edge Function / API is connected
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [apiNotice, setApiNotice] = useState('');

  const handleCheck = async (e) => {
    e.preventDefault();
    const parsed = parseIndianPlate(plate);
    if (!parsed) {
      setError('Valid Indian vehicle number daalein (e.g. UP63AB1234, DL01CA9999, 23BH1234AA).');
      setRtoInfo(null);
      setLiveData(null);
      return;
    }

    setError('');
    setApiNotice('');
    setRtoInfo(parsed);
    setLiveData(null);
    setLoading(true);

    try {
      const customApiUrl = import.meta.env.VITE_VEHICLE_API_URL;
      if (customApiUrl) {
        const res = await fetch(`${customApiUrl}?reg=${encodeURIComponent(parsed.regNo)}`);
        if (res.ok) {
          const json = await res.json();
          if (json && !json.error) {
            setLiveData(json);
            setLoading(false);
            return;
          }
        }
      }

      // Try Supabase Edge Function `vehicle-lookup` if deployed on friend's backend
      if (isSupabaseConfigured && supabase) {
        const { data, error: fnErr } = await supabase.functions.invoke('vehicle-lookup', {
          body: { registrationNumber: parsed.regNo },
        });
        if (!fnErr && data && data.configured !== false && !data.error) {
          setLiveData(data);
          setLoading(false);
          return;
        }
      }

      setApiNotice(
        'Live Vahan/e-Challan API key backend mein abhi active nahi hai — fake sample dikhane ke bajay neeche 1-Tap Official Live Portal links diye hain.'
      );
    } catch {
      setApiNotice(
        'Live RTO API response nahi mila. Neeche 1-Tap Official Portal se genuine Challan, Purchase Date & RC details check karein.'
      );
    } finally {
      setLoading(false);
    }
  };

  const copyAndOpen = (url) => {
    if (rtoInfo?.regNo) {
      navigator.clipboard?.writeText(rtoInfo.regNo).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white">
          <div className="flex items-center gap-2.5">
            <Car className="w-6 h-6" />
            <div>
              <h3 className="font-extrabold text-base">Genuine Vehicle & e-Challan Lookup</h3>
              <p className="text-[11px] text-emerald-100">Zero Fake Data • Official RTO Decoder + Live API & Portals</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <form onSubmit={handleCheck} className="flex gap-2">
            <input
              type="text"
              value={plate}
              onChange={(e) => setPlate(e.target.value.toUpperCase())}
              placeholder="Enter Vehicle No. (e.g. UP63AB1234)"
              className="flex-1 px-4 py-2.5 rounded-xl font-mono font-bold tracking-wider text-sm bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Verify
            </button>
          </form>

          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

          {rtoInfo && (
            <div className="space-y-3 animate-slide-up">
              {/* Genuine Decoded RTO Card */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-lg bg-amber-300 text-slate-950 font-mono font-black text-base tracking-widest border-2 border-slate-900">
                    {rtoInfo.regNo}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(rtoInfo.regNo);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-bold"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Number Copied' : 'Copy No.'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                  <div>
                    <p className="text-slate-500">Registered State</p>
                    <p className="font-bold text-slate-900 dark:text-white">{rtoInfo.stateName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> Genuine RTO Office</p>
                    <p className="font-bold text-slate-900 dark:text-white">{rtoInfo.rtoOffice}</p>
                  </div>
                </div>
              </div>

              {/* Live Genuine Vehicle Details (when Supabase Edge Function / Authorized API returns real records) */}
              {liveData && (
                <div className="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="w-4 h-4" /> LIVE VERIFIED RECORD
                    </span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {liveData.makerModel || liveData.vehicleClass}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Purchase / Reg Date</p>
                      <p className="font-bold">{liveData.registrationDate || liveData.purchaseDate || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 flex items-center gap-1"><IndianRupee className="w-3 h-3" /> Ex-Showroom / IDV Price</p>
                      <p className="font-bold">{liveData.exShowroomPrice || liveData.price || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Fuel / Norms</p>
                      <p className="font-bold">{liveData.fuelType || 'N/A'} {liveData.norms ? `(${liveData.norms})` : ''}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Owner / Class</p>
                      <p className="font-bold">{liveData.ownerSerial ? `Owner #${liveData.ownerSerial}` : liveData.vehicleClass || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Insurance Upto</p>
                      <p className="font-bold text-emerald-600 dark:text-emerald-400">{liveData.insuranceUpto || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">PUC Valid Upto</p>
                      <p className="font-bold text-blue-600 dark:text-blue-400">{liveData.pucUpto || 'N/A'}</p>
                    </div>
                  </div>

                  {Array.isArray(liveData.challans) && (
                    <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800 space-y-2">
                      <h4 className="text-xs font-bold flex items-center gap-1.5">
                        {liveData.challans.length > 0 ? (
                          <><AlertTriangle className="w-4 h-4 text-red-500" /> {liveData.challans.length} Genuine Pending Challan(s)</>
                        ) : (
                          <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> 0 Pending e-Challans</>
                        )}
                      </h4>
                      {liveData.challans.map((c, idx) => (
                        <div key={c.challanNo || idx} className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 text-xs">
                          <div>
                            <p className="font-bold text-red-600 dark:text-red-400">{c.offense}</p>
                            <p className="text-slate-500">{c.challanNo} • {c.date} • {c.status}</p>
                          </div>
                          <span className="font-black">₹{c.amount}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Direct Official Live Portals (Auto-Copies Plate Number — Zero Fake Data!) */}
              {!liveData && (
                <div className="space-y-2.5">
                  {apiNotice && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-200 flex items-start gap-2">
                      <Server className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{apiNotice}</span>
                    </div>
                  )}

                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    1-Tap Official Genuine Check (Auto-Copies {rtoInfo.regNo})
                  </p>

                  <button
                    type="button"
                    onClick={() => copyAndOpen('https://echallan.parivahan.gov.in/index/accused-challan')}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-left transition"
                  >
                    <div>
                      <p className="font-extrabold text-sm">Check Genuine Pending e-Challan</p>
                      <p className="text-[11px] text-rose-100">Official Parivahan e-Challan Portal (copies plate no.)</p>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => copyAndOpen('https://vahan.parivahan.gov.in/nrservices/faces/user/citizen/citizenlogin.xhtml')}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-left transition"
                  >
                    <div>
                      <p className="font-extrabold text-sm">Check Purchase Date, RC, Insurance & PUC</p>
                      <p className="text-[11px] text-blue-100">Official MoRTH Vahan Citizen Portal</p>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => copyAndOpen(`https://www.carinfo.app/rc-details/${rtoInfo.regNo}`)}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-left transition"
                  >
                    <div>
                      <p className="font-extrabold text-sm">Check Vehicle Price, Model & Valuation</p>
                      <p className="text-[11px] text-slate-300">Direct RC Specs & Market Valuation Lookup</p>
                    </div>
                    <ExternalLink className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
