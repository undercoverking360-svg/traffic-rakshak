import React, { useEffect, useState, useRef } from 'react';
import {
  X, Plus, Trash2, Download, Upload, FileText, ShieldCheck, Lock, Unlock,
  Search, Image as ImageIcon, File, Eye, ArrowLeft, KeyRound, Delete, FolderLock
} from 'lucide-react';
import { getAllDigiDocs, saveDigiDoc, deleteDigiDoc } from '../lib/offlineVault.js';
import LocalPdfViewer from './LocalPdfViewer.jsx';

const PIN_KEY = 'tr_vault_pin';

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mime = header?.match(/:(.*?);/)?.[1] || 'application/octet-stream';
  const binary = atob(base64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export default function DigiCloudModal({ onClose, onNotify }) {
  // Vault PIN Lock State
  const [savedPin, setSavedPin] = useState(() => localStorage.getItem(PIN_KEY) || '');
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [setupStage, setSetupStage] = useState('enter'); // 'enter' | 'confirm'
  const [firstPin, setFirstPin] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [changingPin, setChangingPin] = useState(false);

  // Vault Data & Search State
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All'); // 'All' | 'Images' | 'PDFs' | 'IDs'
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewingDoc, setViewingDoc] = useState(null);

  // Add Form State
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('Driving Licence (DL)');
  const [docNumber, setDocNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [fileData, setFileData] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileKind, setFileKind] = useState(''); // 'image' | 'pdf' | 'doc'

  const importRef = useRef(null);
  const imageInputRef = useRef(null);
  const pdfInputRef = useRef(null);

  useEffect(() => {
    getAllDigiDocs().then(setDocs).catch(() => {});
  }, []);

  // PIN Keypad Logic
  const handlePinDigit = (digit) => {
    setPinErr('');
    if (pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);

    if (next.length === 4) {
      setTimeout(() => {
        if (!savedPin || changingPin) {
          if (setupStage === 'enter') {
            setFirstPin(next);
            setPinInput('');
            setSetupStage('confirm');
          } else {
            if (next === firstPin) {
              localStorage.setItem(PIN_KEY, next);
              setSavedPin(next);
              setUnlocked(true);
              setChangingPin(false);
              setSetupStage('enter');
              setPinInput('');
              onNotify?.('4-Digit Vault PIN set & locked safely! 🔐');
            } else {
              setPinErr('PINs did not match. Try again.');
              setPinInput('');
              setSetupStage('enter');
              setFirstPin('');
            }
          }
        } else {
          if (next === savedPin) {
            setUnlocked(true);
            setPinInput('');
          } else {
            setPinErr('Wrong 4-digit PIN. Try again.');
            setPinInput('');
          }
        }
      }, 150);
    }
  };

  const handlePinBackspace = () => {
    setPinErr('');
    setPinInput((p) => p.slice(0, -1));
  };

  const handleResetPin = () => {
    localStorage.removeItem(PIN_KEY);
    setSavedPin('');
    setUnlocked(false);
    setChangingPin(false);
    setSetupStage('enter');
    setFirstPin('');
    setPinInput('');
    onNotify?.('Vault PIN cleared. Please set a new 4-digit PIN.');
  };

  const handleFilePick = (e, kindHint) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      onNotify?.('Max file size is 15 MB per vault item.');
      return;
    }
    const isImg = file.type.startsWith('image/') || kindHint === 'image';
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const reader = new FileReader();
    reader.onload = () => {
      setFileData(String(reader.result));
      setFileName(file.name);
      setFileKind(isImg ? 'image' : isPdf ? 'pdf' : 'doc');
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      onNotify?.(`${isImg ? 'Image' : isPdf ? 'PDF' : 'Document'} attached & ready to save!`);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const detectedKind =
      fileKind ||
      (fileData.startsWith('data:image/')
        ? 'image'
        : fileData.startsWith('data:application/pdf')
        ? 'pdf'
        : 'doc');

    const newDoc = {
      id: `doc-${Date.now()}`,
      title: title.trim(),
      docType,
      docNumber: docNumber.trim(),
      expiry,
      fileData,
      fileName,
      fileKind: detectedKind,
      savedAt: new Date().toISOString(),
    };
    await saveDigiDoc(newDoc);
    setDocs((prev) => [newDoc, ...prev]);
    setTitle('');
    setDocNumber('');
    setExpiry('');
    setFileData('');
    setFileName('');
    setFileKind('');
    setShowAddForm(false);
    onNotify?.('Saved securely inside DigiCloud Vault! 🔒');
  };

  const handleDelete = async (id) => {
    await deleteDigiDoc(id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
    if (viewingDoc?.id === id) setViewingDoc(null);
    onNotify?.('Document removed from Vault.');
  };

  const handleDownloadFile = (doc) => {
    if (!doc.fileData) return;
    try {
      const blob = dataUrlToBlob(doc.fileData);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.fileName || `${doc.title}.${doc.fileKind === 'pdf' ? 'pdf' : 'jpg'}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      onNotify?.('Unable to export file.');
    }
  };

  const handleExportJSON = () => {
    const payload = JSON.stringify(
      { app: 'Traffic Rakshak DigiCloud Vault', exportedAt: new Date().toISOString(), docs },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `traffic-rakshak-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify?.('JSON Vault backup exported!');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed.docs;
        if (!Array.isArray(list)) throw new Error('Invalid JSON');
        for (const item of list) {
          if (item.id && item.title) await saveDigiDoc(item);
        }
        const refreshed = await getAllDigiDocs();
        setDocs(refreshed);
        onNotify?.(`Imported ${list.length} vault document(s)!`);
      } catch {
        onNotify?.('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const filteredDocs = docs.filter((d) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.title?.toLowerCase().includes(q) ||
      d.docType?.toLowerCase().includes(q) ||
      d.docNumber?.toLowerCase().includes(q) ||
      d.fileName?.toLowerCase().includes(q);
    if (!matchesQuery) return false;

    const kind = d.fileKind || (d.fileData?.startsWith('data:image/') ? 'image' : d.fileData?.startsWith('data:application/pdf') ? 'pdf' : 'doc');
    if (filterCat === 'Images') return kind === 'image';
    if (filterCat === 'PDFs') return kind === 'pdf';
    if (filterCat === 'IDs') return ['Driving Licence (DL)', 'Vehicle RC', 'Motor Insurance', 'PUC Certificate'].includes(d.docType);
    return true;
  });

  // 1. LOCK SCREEN (4-DIGIT PIN KEYPAD)
  if (!unlocked || changingPin) {
    const isSetup = !savedPin || changingPin;
    return (
      <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
        <div className="w-full max-w-sm rounded-3xl bg-zinc-950 text-white border border-zinc-800 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <FolderLock className="w-5 h-5 text-cyan-400" />
              <span className="font-extrabold text-sm">DigiCloud Security Vault</span>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
              <Lock className="w-7 h-7 text-cyan-400" />
            </div>

            <div>
              <h3 className="text-lg font-black">
                {isSetup
                  ? setupStage === 'enter'
                    ? 'Set 4-Digit Vault PIN'
                    : 'Confirm 4-Digit PIN'
                  : 'Enter 4-Digit Vault PIN'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {isSetup
                  ? 'Protect your DL, RC, PDFs & private photos inside Vault'
                  : 'Unlock your encrypted local document vault'}
              </p>
            </div>

            {/* 4 PIN Dots */}
            <div className="flex items-center justify-center gap-4 py-1">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    idx < pinInput.length
                      ? 'bg-cyan-400 border-cyan-400 scale-110 shadow-[0_0_10px_rgba(34,211,238,0.6)]'
                      : 'border-zinc-600 bg-transparent'
                  }`}
                />
              ))}
            </div>

            {pinErr && <p className="text-xs font-bold text-red-400">{pinErr}</p>}

            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handlePinDigit(d)}
                  className="h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 border border-zinc-800 font-black text-lg transition"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onClick={changingPin ? () => setChangingPin(false) : handleResetPin}
                className="h-12 rounded-2xl bg-zinc-900/60 hover:bg-zinc-800 text-[11px] font-bold text-zinc-400"
              >
                {changingPin ? 'Cancel' : 'Reset'}
              </button>
              <button
                type="button"
                onClick={() => handlePinDigit('0')}
                className="h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-95 border border-zinc-800 font-black text-lg transition"
              >
                0
              </button>
              <button
                type="button"
                onClick={handlePinBackspace}
                className="h-12 rounded-2xl bg-zinc-900/60 hover:bg-zinc-800 flex items-center justify-center text-zinc-300"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. IN-APP DOCUMENT / IMAGE / PDF VIEWER
  if (viewingDoc) {
    const kind =
      viewingDoc.fileKind ||
      (viewingDoc.fileData?.startsWith('data:image/')
        ? 'image'
        : viewingDoc.fileData?.startsWith('data:application/pdf')
        ? 'pdf'
        : 'doc');

    return (
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 backdrop-blur-sm p-2 sm:p-5 animate-fade-in">
        <div className="w-full max-w-4xl h-[92vh] flex flex-col rounded-2xl overflow-hidden bg-zinc-950 text-white border border-zinc-800 shadow-2xl">
          <div className="flex items-center justify-between gap-2 px-4 py-3 bg-zinc-900 border-b border-zinc-800">
            <button
              onClick={() => setViewingDoc(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Vault
            </button>
            <div className="min-w-0 text-center">
              <h3 className="font-bold text-sm truncate">{viewingDoc.title}</h3>
              <p className="text-[10px] text-zinc-400 truncate">
                {viewingDoc.docType} {viewingDoc.docNumber ? `• ${viewingDoc.docNumber}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {viewingDoc.fileData && (
                <button
                  onClick={() => handleDownloadFile(viewingDoc)}
                  className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white"
                  title="Export File Copy"
                >
                  <Download className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => handleDelete(viewingDoc.id)}
                className="p-2 rounded-xl bg-red-950/60 hover:bg-red-600 text-red-400 hover:text-white"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-black flex flex-col">
            {viewingDoc.fileData && kind === 'image' ? (
              <div className="flex-1 flex items-center justify-center p-4">
                <img
                  src={viewingDoc.fileData}
                  alt={viewingDoc.title}
                  className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                />
              </div>
            ) : viewingDoc.fileData && kind === 'pdf' ? (
              <LocalPdfViewer dataUrl={viewingDoc.fileData} />
            ) : (
              <div className="p-6 max-w-md mx-auto my-auto w-full rounded-2xl bg-zinc-900 border border-zinc-800 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-black">{viewingDoc.title}</h4>
                <div className="space-y-1.5 text-xs text-zinc-300">
                  <p><span className="text-zinc-500">Type:</span> {viewingDoc.docType}</p>
                  {viewingDoc.docNumber && <p><span className="text-zinc-500">Number:</span> {viewingDoc.docNumber}</p>}
                  {viewingDoc.expiry && <p><span className="text-zinc-500">Expiry:</span> {viewingDoc.expiry}</p>}
                  <p><span className="text-zinc-500">Saved:</span> {new Date(viewingDoc.savedAt).toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. UNLOCKED VAULT DASHBOARD
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-5 animate-fade-in">
      <div className="w-full max-w-3xl h-[92vh] flex flex-col rounded-2xl overflow-hidden bg-zinc-950 text-white border border-zinc-800 shadow-2xl">
        {/* Vault Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-gradient-to-r from-zinc-900 via-slate-900 to-cyan-950 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center">
              <Unlock className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">DigiCloud Private Vault</h3>
              <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> PIN Unlocked • {docs.length} Item(s) Stored
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => { setChangingPin(true); setSetupStage('enter'); setPinInput(''); }}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold flex items-center gap-1"
              title="Change 4-digit PIN"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" /> PIN
            </button>
            <button
              onClick={() => { setUnlocked(false); setPinInput(''); }}
              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-bold flex items-center gap-1"
              title="Lock Vault"
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" /> Lock
            </button>
            <button onClick={onClose} className="p-2 rounded-lg bg-zinc-800 hover:bg-red-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Top Search Bar + Add & Backup Actions */}
        <div className="p-3.5 sm:px-5 bg-zinc-900/70 border-b border-zinc-800 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search vault docs, RC, DL, PDF, number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-black border border-zinc-800 text-white placeholder-zinc-500 outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <button
              onClick={() => setShowAddForm((s) => !s)}
              className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" /> {showAddForm ? 'Close' : 'Add Doc / Image / PDF'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {['All', 'Images', 'PDFs', 'IDs'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCat(cat)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition ${
                    filterCat === cat ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleExportJSON}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-semibold"
              >
                <Download className="w-3 h-3 text-cyan-400" /> Export JSON
              </button>
              <button
                onClick={() => importRef.current?.click()}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] font-semibold"
              >
                <Upload className="w-3 h-3 text-emerald-400" /> Import JSON
              </button>
              <input ref={importRef} type="file" accept=".json,application/json" onChange={handleImportJSON} className="hidden" />
            </div>
          </div>
        </div>

        {/* Vault Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Add Document / Image / PDF Form */}
          {showAddForm && (
            <form onSubmit={handleAdd} className="p-4 rounded-2xl bg-zinc-900 border border-cyan-500/40 space-y-3 animate-slide-up">
              <h4 className="text-xs font-black uppercase tracking-wider text-cyan-400">
                Add New Item to Locked Vault
              </h4>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="Document Name (e.g. My DL / Bike RC)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="px-3 py-2 rounded-xl text-sm bg-black border border-zinc-800 outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="px-3 py-2 rounded-xl text-sm bg-black border border-zinc-800 outline-none"
                >
                  <option>Driving Licence (DL)</option>
                  <option>Vehicle RC</option>
                  <option>Motor Insurance</option>
                  <option>PUC Certificate</option>
                  <option>Aadhaar / ID Proof</option>
                  <option>Other Document</option>
                </select>
                <input
                  type="text"
                  placeholder="Number / Policy ID (optional)"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="px-3 py-2 rounded-xl text-sm bg-black border border-zinc-800 outline-none"
                />
                <input
                  type="date"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="px-3 py-2 rounded-xl text-sm bg-black border border-zinc-800 outline-none"
                />
              </div>

              {/* Separate Quick Pickers for Image & PDF */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold flex items-center gap-1.5 border border-zinc-700"
                >
                  <ImageIcon className="w-4 h-4 text-emerald-400" /> Add Image / Photo
                </button>
                <button
                  type="button"
                  onClick={() => pdfInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold flex items-center gap-1.5 border border-zinc-700"
                >
                  <File className="w-4 h-4 text-rose-400" /> Add PDF Document
                </button>
                {fileName && (
                  <span className="text-[11px] font-semibold text-cyan-400 truncate max-w-[200px]">
                    ✓ {fileName}
                  </span>
                )}
                <input ref={imageInputRef} type="file" accept="image/*" onChange={(e) => handleFilePick(e, 'image')} className="hidden" />
                <input ref={pdfInputRef} type="file" accept="application/pdf,.pdf" onChange={(e) => handleFilePick(e, 'pdf')} className="hidden" />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black"
              >
                Save Inside Vault
              </button>
            </form>
          )}

          {/* Vault Items Grid */}
          {filteredDocs.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-zinc-500">
              <FolderLock className="w-10 h-10 mx-auto opacity-40" />
              <p className="text-sm font-semibold">
                {docs.length === 0 ? 'Your Vault is empty. Tap "+ Add Doc / Image / PDF" above.' : 'No matching documents found.'}
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {filteredDocs.map((doc) => {
                const kind =
                  doc.fileKind ||
                  (doc.fileData?.startsWith('data:image/')
                    ? 'image'
                    : doc.fileData?.startsWith('data:application/pdf')
                    ? 'pdf'
                    : 'doc');

                return (
                  <div
                    key={doc.id}
                    onClick={() => setViewingDoc(doc)}
                    className="cursor-pointer group p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-cyan-500 transition flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {kind === 'image' && doc.fileData ? (
                        <img
                          src={doc.fileData}
                          alt={doc.title}
                          className="w-12 h-12 rounded-xl object-cover border border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                            kind === 'pdf'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          }`}
                        >
                          {kind === 'pdf' ? <File className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h5 className="font-bold text-sm truncate group-hover:text-cyan-400 transition">
                          {doc.title}
                        </h5>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {doc.docType} {doc.docNumber ? `• ${doc.docNumber}` : ''}
                        </p>
                        {doc.expiry && (
                          <p className="text-[10px] text-amber-400 font-semibold mt-0.5">Exp: {doc.expiry}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setViewingDoc(doc)}
                        className="p-2 rounded-xl bg-zinc-800 hover:bg-cyan-500 hover:text-black transition"
                        title="Open Document"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-2 rounded-xl text-red-400 hover:bg-red-950/60 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
