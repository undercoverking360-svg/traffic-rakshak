import React, { useState } from 'react';
import { X, Search, Car, AlertTriangle, CheckCircle2, ExternalLink, MapPin } from 'lucide-react';
import { RTO_STATE_MAP, RTO_CITY_SAMPLE } from '../data/seedData.js';

function decodeVehicle(raw) {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length < 6) return null;

  const stateCode = clean.slice(0, 2);
  const rtoPrefix = clean.slice(0, 4);
  const stateName = RTO_STATE_MAP[stateCode] || 'India (RTO Registered)';
  const rtoOffice = RTO_CITY_SAMPLE[rtoPrefix] || `${stateName} District RTO (${rtoPrefix})`;

  // Deterministic preview hash for public-safe demo lookup
  const sum = clean.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const pendingChallans = sum % 3;
  const totalFine = pendingChallans * 1000;
  const vehicleClass = sum % 2 === 0 ? 'LMV (Four Wheeler / Car)' : 'MCWG (Two Wheeler)';
  const fuelType = sum % 3 === 0 ? 'CNG / Petrol' : 'Petrol (BS-VI)';
  const regYear = 2018 + (sum % 8);

  return {
    regNo: clean,
    stateName,
    rtoOffice,
    vehicleClass,
    fuelType,
    regYear,
    insuranceStatus: sum % 4 === 0 ? 'Expiring Soon' : 'Active (Valid)',
    pucStatus: sum % 5 === 0 ? 'Renewal Due' : 'Valid',
    pendingChallans,
    totalFine,
    challans:
      pendingChallans === 0
        ? []
        : Array.from({ length: pendingChallans }).map((_, i) => ({
            id: `CH${regYear}${1042 + i * 37}`,
            offense: i === 0 ? 'Over Speeding / Red Light Violation' : 'No Helmet / Lane Discipline',
            amount: 1000,
            date: `2026-10-${12 + i * 7}`,
            status: 'Pending',
          })),
  };
}

export default function VehicleCheckModal({ onClose }) {
  const [plate, setPlate] = useState('UP63AB1234');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = (e) => {
    e.preventDefault();
    const decoded = decodeVehicle(plate);
    if (!decoded) {
      setError('Enter a valid Indian vehicle number (e.g. UP63AB1234, DL01CA9999).');
      setResult(null);
      return;
    }
    setError('');
    setResult(decoded);
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white">
          <div className="flex items-center gap-2.5">
            <Car className="w-6 h-6" />
            <div>
              <h3 className="font-extrabold text-base">Vehicle No. Verification</h3>
              <p className="text-[11px] text-emerald-100">RTO Decoder, Status & e-Challan Summary</p>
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
              placeholder="e.g. UP63AB1234"
              className="flex-1 px-4 py-2.5 rounded-xl font-mono font-bold tracking-wider text-sm bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shrink-0"
            >
              <Search className="w-4 h-4" /> Verify
            </button>
          </form>

          {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

          {result && (
            <div className="space-y-3 animate-slide-up">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-lg bg-amber-300 text-slate-950 font-mono font-black text-base tracking-widest border-2 border-slate-900">
                    {result.regNo}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                      result.pendingChallans > 0
                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                    }`}
                  >
                    {result.pendingChallans > 0 ? <AlertTriangle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    {result.pendingChallans} Pending Challan(s)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                  <div>
                    <p className="text-slate-500">Registered State</p>
                    <p className="font-bold text-slate-900 dark:text-white">{result.stateName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> RTO Office</p>
                    <p className="font-bold text-slate-900 dark:text-white">{result.rtoOffice}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Vehicle Class</p>
                    <p className="font-bold text-slate-900 dark:text-white">{result.vehicleClass}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Fuel / Reg Year</p>
                    <p className="font-bold text-slate-900 dark:text-white">{result.fuelType} ({result.regYear})</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Insurance Status</p>
                    <p className="font-bold text-emerald-600 dark:text-emerald-400">{result.insuranceStatus}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">PUC Status</p>
                    <p className="font-bold text-blue-600 dark:text-blue-400">{result.pucStatus}</p>
                  </div>
                </div>
              </div>

              {result.challans.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-slate-500">Sample e-Challan History (Total ₹{result.totalFine})</h4>
                  {result.challans.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs">
                      <div>
                        <p className="font-bold text-red-700 dark:text-red-300">{c.offense}</p>
                        <p className="text-slate-500">{c.id} • {c.date}</p>
                      </div>
                      <span className="font-black text-red-600 dark:text-red-400">₹{c.amount}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Public Data Notice:</strong> RTO state & office codes are decoded locally. Sample challan/status preview is shown until you connect an authorized Vahan/Parivahan API key in your backend.
                <a
                  href="https://echallan.parivahan.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Verify Live on Official e-Challan Portal <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
