import React, { useState } from 'react';
import { X, Save, User, Phone, Mail, MapPin, Building2, Home, Hash } from 'lucide-react';

export default function ProfileModal({ profile, onSave, onClose }) {
  const [form, setForm] = useState(profile);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white">
          <div className="flex items-center gap-3">
            <img
              src={form.avatar}
              alt={form.name}
              className="w-12 h-12 rounded-full bg-white/20 border-2 border-white object-cover"
            />
            <div>
              <h3 className="font-bold text-base">{form.name || 'User Profile'}</h3>
              <p className="text-xs text-blue-200">Traffic Rakshak Member ID</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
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
              className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold text-sm hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm"
            >
              <Save className="w-4 h-4" /> Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
