import React, { useState, useRef } from 'react';
import { Shield, Mail, Lock, User, Phone, MapPin, Building2, Home, Hash, ArrowRight, Sparkles, Eye, EyeOff, Camera } from 'lucide-react';
import { supabase, isSupabaseConfigured, fetchUserProfileFromCloud, syncUserProfileToCloud } from '../lib/supabase.js';
import { compressAvatarFile } from '../lib/imageUtils.js';

export default function AuthPage({ onAuthSuccess, onSkip }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customAvatar, setCustomAvatar] = useState('');
  const [customAvatarBlob, setCustomAvatarBlob] = useState(null);
  const avatarInputRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    state: 'Uttar Pradesh',
    district: 'Mirzapur',
    city: '',
    pincode: '',
  });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { blob, dataUrl } = await compressAvatarFile(file, 192, 0.68);
      setCustomAvatarBlob(blob);
      setCustomAvatar(dataUrl);
    } catch {
      setError('Could not read profile photo.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
          setError('Please enter your name, valid email, and password (min 6 characters).');
          setLoading(false);
          return;
        }
        let syncedProfile = {
          name: form.name.trim(),
          phone: form.phone.trim() || '+91 9876543210',
          email: form.email.trim(),
          state: form.state.trim() || 'Uttar Pradesh',
          district: form.district.trim() || 'Mirzapur',
          city: form.city.trim() || form.district.trim() || 'City',
          pincode: form.pincode.trim() || '231001',
          avatar: customAvatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(form.name.trim())}`,
        };
        if (isSupabaseConfigured && supabase) {
          const { data, error: supaErr } = await supabase.auth.signUp({
            email: form.email.trim(),
            password: form.password,
            options: {
              data: {
                full_name: syncedProfile.name,
                phone: syncedProfile.phone,
                state: syncedProfile.state,
                district: syncedProfile.district,
                city: syncedProfile.city,
                pincode: syncedProfile.pincode,
              },
            },
          });
          if (supaErr) throw supaErr;
          if (data?.session) {
            const res = await syncUserProfileToCloud(syncedProfile, customAvatarBlob);
            if (res?.profile) syncedProfile = res.profile;
          }
        }
        onAuthSuccess(syncedProfile);
      } else {
        if (!form.email.trim() || !form.password) {
          setError('Please enter your email and password.');
          setLoading(false);
          return;
        }
        if (isSupabaseConfigured && supabase) {
          const { data, error: supaErr } = await supabase.auth.signInWithPassword({
            email: form.email.trim(),
            password: form.password,
          });
          if (supaErr) throw supaErr;
          const cloudProfile = await fetchUserProfileFromCloud(data.user);
          onAuthSuccess(cloudProfile || {
            name: form.email.split('@')[0],
            phone: '',
            email: form.email.trim(),
            state: 'Uttar Pradesh',
            district: 'Mirzapur',
            city: '',
            pincode: '',
            avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(form.email.trim())}`,
          });
        } else {
          const displayName = form.email.split('@')[0].replace(/[^a-zA-Z0-9 ]/g, ' ');
          onAuthSuccess({
            name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
            phone: form.phone || '+91 9876543210',
            email: form.email.trim(),
            state: 'Uttar Pradesh',
            district: 'Mirzapur',
            city: 'Mirzapur City',
            pincode: '231001',
            avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(form.email.trim())}`,
          });
        }
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white flex flex-col items-center justify-center p-4">
      {/* Subtle Top Radial Glow */}
      <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[620px] h-[340px] rounded-full bg-blue-500/25 blur-3xl" />
      <div className="pointer-events-none absolute top-24 right-10 w-64 h-64 rounded-full bg-cyan-400/15 blur-3xl animate-pulse" />

      {/* Main Glass Card */}
      <div className="relative z-20 w-full max-w-md rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl overflow-hidden animate-slide-up">
        {/* Card Brand Header */}
        <div className="px-6 pt-6 pb-4 text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-2 shadow-xl shadow-blue-600/30 animate-float-slow flex items-center justify-center border border-white/30">
            <img src="./icon.svg" alt="Traffic Rakshak" className="w-full h-full object-contain" />
          </div>
          <h1 className="mt-3 text-2xl font-black tracking-tight bg-gradient-to-r from-white via-cyan-100 to-amber-200 bg-clip-text text-transparent">
            Traffic Rakshak
          </h1>
          <p className="text-xs text-blue-200/90 mt-1 flex items-center justify-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            भारत सड़क सुरक्षा एवं यातायात शिक्षा
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mx-6 mb-4 p-1 rounded-2xl bg-slate-950/40 border border-white/10 grid grid-cols-2">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2 rounded-xl text-sm font-bold transition-all ${
              mode === 'login'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`py-2 rounded-xl text-sm font-bold transition-all ${
              mode === 'signup'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-3">
          {mode === 'signup' && (
            <>
              <div className="flex items-center justify-center gap-3 pb-1">
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="relative group w-16 h-16 rounded-full bg-white/15 border-2 border-cyan-300/70 overflow-hidden flex items-center justify-center"
                >
                  {customAvatar ? (
                    <img src={customAvatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-cyan-200" />
                  )}
                </button>
                <div className="text-left">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="text-xs font-bold text-cyan-200 hover:underline block"
                  >
                    {customAvatar ? 'Change Profile Photo' : '+ Add Profile Photo'}
                  </button>
                  <span className="text-[10px] text-blue-200/70">Optional (Gallery / Camera)</span>
                </div>
                <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </div>
              <div className="relative">
                <User className="w-4 h-4 text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Phone Number (+91)"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              placeholder="Gmail / Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white"
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {mode === 'signup' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="State"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl text-xs bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div className="relative">
                <Building2 className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="District"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl text-xs bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div className="relative">
                <Home className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="City / Village"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl text-xs bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
              <div className="relative">
                <Hash className="w-3.5 h-3.5 text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Pin Code"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="w-full pl-8 pr-2.5 py-2 rounded-xl text-xs bg-white/10 border border-white/20 text-white placeholder-blue-200/60 outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="px-3 py-2 rounded-xl bg-red-500/20 border border-red-400/40 text-xs text-red-200 font-semibold">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-110 text-slate-950 font-black text-sm shadow-xl shadow-orange-500/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Login to Traffic Rakshak' : 'Create Free Account'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-blue-100 flex items-center justify-center gap-1.5 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Explore Instantly as Guest
          </button>
        </form>
      </div>

      {/* Multi-Layered Animated SVG Waves at Bottom */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 overflow-hidden leading-none">
        <svg
          className="relative block w-[200%] h-32 sm:h-44 animate-wave-slow"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(37, 99, 235, 0.35)"
            d="M0,64 C180,140 360,0 540,72 C720,144 900,12 1080,80 C1260,140 1350,40 1440,64 L1440,160 L0,160 Z"
          />
        </svg>
        <svg
          className="absolute bottom-0 left-0 block w-[200%] h-28 sm:h-36 animate-wave-mid"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(6, 182, 212, 0.32)"
            d="M0,96 C200,20 400,150 600,88 C800,26 1000,145 1200,82 C1320,44 1390,90 1440,96 L1440,160 L0,160 Z"
          />
        </svg>
        <svg
          className="absolute bottom-0 left-0 block w-[200%] h-20 sm:h-28 animate-wave-fast"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(15, 23, 42, 0.72)"
            d="M0,110 C240,60 480,150 720,104 C960,58 1200,148 1440,96 L1440,160 L0,160 Z"
          />
        </svg>
      </div>
    </div>
  );
}
