import React, { useState, useRef } from 'react';
import { X, Save, User, Phone, Mail, MapPin, Building2, Home, Hash, Camera, RotateCcw, Loader2 } from 'lucide-react';
import { compressAvatarFile } from '../lib/imageUtils.js';

const PRESET_AVATARS = [
  'https://api.dicebear.com/9.x/avataaars/svg?seed=TrafficRakshak',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Ritik',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=RakshakGirl',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Officer',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Highway',
];

export default function ProfileModal({ profile, onSave, onClose }) {
  const [form, setForm] = useState(profile);
  const [pendingBlob, setPendingBlob] = useState(null);
  const [compressedKb, setCompressedKb] = useState(0);
  const [saving, setSaving] = useState(false);
  const [photoErr, setPhotoErr] = useState('');
  const fileRef = useRef(null);

  const handlePhotoPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoErr('');
    try {
      const { blob, dataUrl, sizeKb } = await compressAvatarFile(file, 192, 0.68);
      setPendingBlob(blob);
      setCompressedKb(sizeKb);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
    } catch {
      setPhotoErr('Could not process this image. Try another photo.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPhotoErr('');
    setSaving(true);
    try {
      await onSave(form, pendingBlob);
      onClose();
    } catch (err) {
      setPhotoErr(err?.message || 'Failed to upload profile to Supabase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
          <div className="flex items-center gap-3.5">
            <div className="relative group">
              <img
                src={form.avatar}
                alt={form.name}
                className="w-16 h-16 rounded-full bg-white/20 border-2 border-white object-cover shadow-lg"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-black text-white border border-white shadow-md hover:scale-110 transition"
                title="Upload Profile Photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoPick}
                className="hidden"
              />
            </div>
            <div>
              <h3 className="font-bold text-base">{form.name || 'User Profile'}</h3>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1 mt-0.5"
              >
                <Camera className="w-3 h-3" /> Change Profile Photo
              </button>
              {compressedKb > 0 && (
                <p className="text-[10px] text-emerald-300 font-bold mt-0.5">
                  Compressed: {compressedKb} KB • Ready for Supabase Upload
                </p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Profile Photo (Compressed &rarr; Supabase Cloud)
              </span>
              <button
                type="button"
                onClick={() => {
                  setPendingBlob(null);
                  setCompressedKb(0);
                  setForm((prev) => ({ ...prev, avatar: PRESET_AVATARS[0] }));
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" /> Upload Photo
              </button>
              {PRESET_AVATARS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => {
                    setPendingBlob(null);
                    setCompressedKb(0);
                    setForm((prev) => ({ ...prev, avatar: url }));
                  }}
                  className={`w-9 h-9 rounded-full overflow-hidden border-2 shrink-0 transition ${
                    form.avatar === url ? 'border-blue-600 scale-110' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="Preset" className="w-full h-full object-cover bg-white" />
                </button>
              ))}
            </div>
            {photoErr && <p className="text-[11px] font-semibold text-red-500">{photoErr}</p>}
          </div>

          {[
            { key: 'name', label: 'Full Name', icon: User, type: 'text' },
            { key: 'phone', label: 'Phone Number', icon: Phone, type: 'tel' },
            { key: 'email', label: 'Gmail / Email', icon: Mail, type: 'email' },
            { key: 'state', label: 'State', icon: MapPin, type: 'text' },
            { key: 'district', label: 'District', icon: Building2, type: 'text' },
            { key: 'city', label: 'City / Village', icon: Home, type: 'text' },
            { key: 'pincode', label: 'Pin Code', icon: Hash, type: 'text' },
          ].map((field) => {
            const Icon = field.icon;
            return (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {field.label}
                </label>
                <div className="relative">
                  <Icon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={field.type}
                    value={form[field.key] || ''}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    required={field.key === 'name'}
                    className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            );
          })}

          <div className="pt-2 flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Uploading to Supabase...' : 'Save to Cloud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
