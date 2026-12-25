import React, { useEffect, useState, useRef } from 'react';
import { X, Cloud, Plus, Trash2, Download, Upload, FileText, ShieldCheck } from 'lucide-react';
import { getAllDigiDocs, saveDigiDoc, deleteDigiDoc } from '../lib/offlineVault.js';

export default function DigiCloudModal({ onClose, onNotify }) {
  const [docs, setDocs] = useState([]);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('Driving Licence (DL)');
  const [docNumber, setDocNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [fileData, setFileData] = useState('');
  const [fileName, setFileName] = useState('');
  const importRef = useRef(null);

  useEffect(() => {
    getAllDigiDocs().then(setDocs).catch(() => {});
  }, []);

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify?.('Please pick a document/photo under 2 MB for local DigiCloud.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFileData(String(reader.result));
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const newDoc = {
      id: `doc-${Date.now()}`,
      title: title.trim(),
      docType,
      docNumber: docNumber.trim(),
      expiry,
      fileData,
      fileName,
      savedAt: new Date().toISOString(),
    };
    await saveDigiDoc(newDoc);
    setDocs((prev) => [newDoc, ...prev]);
    setTitle('');
    setDocNumber('');
    setExpiry('');
    setFileData('');
    setFileName('');
    onNotify?.('Document saved securely in local DigiCloud!');
  };

  const handleDelete = async (id) => {
    await deleteDigiDoc(id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
    onNotify?.('Document removed from DigiCloud.');
  };

  const handleExportJSON = () => {
    const payload = JSON.stringify({ app: 'Traffic Rakshak DigiCloud', exportedAt: new Date().toISOString(), docs }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `traffic-rakshak-digicloud-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.('JSON backup exported! Safe to restore after reinstall.');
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
        onNotify?.(`Imported ${list.length} document(s) successfully!`);
      } catch {
        onNotify?.('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-cyan-600 to-blue-700 text-white">
          <div className="flex items-center gap-2.5">
            <Cloud className="w-6 h-6" />
            <div>
              <h3 className="font-extrabold text-base">DigiCloud Local Vault</h3>
              <p className="text-[11px] text-cyan-100">Stored strictly in local app storage • JSON backup supported</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Export / Import Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" /> 100% On-Device Private Storage
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button
              onClick={() => importRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5" /> Import JSON
            </button>
            <input ref={importRef} type="file" accept=".json,application/json" onChange={handleImportJSON} className="hidden" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Add Document Form */}
          <form onSubmit={handleAdd} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Add Important Document
            </h4>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Document Title (e.g. My Bike RC)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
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
                placeholder="Doc / Policy Number"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              />
              <input
                type="date"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
                + Attach Image/PDF ({fileName || 'optional, max 2MB'})
                <input type="file" accept="image/*,.pdf" onChange={handleFilePick} className="hidden" />
              </label>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold"
              >
                <Plus className="w-4 h-4" /> Save to DigiCloud
              </button>
            </div>
          </form>

          {/* Saved Docs List */}
          <div className="space-y-2.5">
            {docs.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
                No documents saved yet. Add your DL, RC, Insurance or import a JSON backup.
              </div>
            ) : (
              docs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h5 className="font-bold text-sm truncate">{doc.title}</h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {doc.docType} {doc.docNumber ? `• ${doc.docNumber}` : ''} {doc.expiry ? `• Exp: ${doc.expiry}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {doc.fileData && (
                      <a
                        href={doc.fileData}
                        download={doc.fileName || `${doc.title}`}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-semibold hover:bg-slate-200"
                      >
                        View
                      </a>
                    )}
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
