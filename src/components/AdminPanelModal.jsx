import React, { useState } from 'react';
import { X, ShieldCheck, Video, BookOpen, Bell, Map, Trash2, LogOut, Plus, Database } from 'lucide-react';
import { ADMIN_DEMO_EMAIL, ADMIN_DEMO_PASS } from '../data/seedData.js';
import { isSupabaseConfigured } from '../lib/supabase.js';

export default function AdminPanelModal({
  videos,
  pdfBooks,
  notices,
  statesMaps,
  communityPosts,
  onAddVideo,
  onDeleteVideo,
  onAddPdf,
  onDeletePdf,
  onAddNotice,
  onDeleteNotice,
  onAddMap,
  onDeletePost,
  onClose,
  onNotify,
}) {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('videos');

  // Forms
  const [vidForm, setVidForm] = useState({ title: '', category: 'Latest Updates', duration: '05:00', author: 'Traffic Rakshak Admin', url: '', thumbnail: '', description: '', is3D: false });
  const [pdfForm, setPdfForm] = useState({ title: '', subtitle: '', category: 'Official Guide', author: 'Traffic Rakshak', pdfUrl: '', description: '', chapterTitle: '', chapterContent: '' });
  const [notForm, setNotForm] = useState({ type: 'case-study', state: 'Uttar Pradesh', location: '', severity: 'High', title: '', summary: '', lesson: '', animationType: 'fog-collision', videoUrl: '' });
  const [mapForm, setMapForm] = useState({ stateCode: '', name: '', sizeMB: 25, highways: '', cities: '' });

  const handleLogin = (e) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === ADMIN_DEMO_EMAIL && password === ADMIN_DEMO_PASS) {
      setAuthed(true);
      setErr('');
      onNotify?.('Admin Console Unlocked — Live updates enabled!');
    } else {
      setErr('Invalid admin credentials.');
    }
  };

  if (!authed) {
    return (
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-fade-in">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 to-blue-900 p-5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="font-extrabold text-base">Admin Operation Panel</h3>
                <p className="text-[11px] text-slate-300">Manage live videos, PDFs, maps & notices</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleLogin} className="p-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@traffic.in"
                required
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {err && <p className="text-xs font-semibold text-red-500">{err}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm"
            >
              Login to Admin Panel
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              Supports Cloudinary & GitHub raw asset URLs. Connect Supabase Auth for production role security.
            </p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-2 sm:p-5 animate-fade-in">
      <div className="w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="font-extrabold text-sm sm:text-base">Traffic Rakshak Admin Control Center</h3>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Database className="w-3 h-3" />
                {isSupabaseConfigured ? 'Connected to Live Supabase Backend' : 'Local Live Sync Mode (connect .env for Supabase)'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAuthed(false)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-red-500">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="flex overflow-x-auto no-scrollbar border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 px-3">
          {[
            { id: 'videos', label: 'Videos', icon: Video },
            { id: 'pdfs', label: 'PDF Books', icon: BookOpen },
            { id: 'notices', label: 'Notice Board', icon: Bell },
            { id: 'maps', label: 'Offline Maps', icon: Map },
            { id: 'community', label: 'Moderation', icon: ShieldCheck },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition ${
                  tab === t.id
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {tab === 'videos' && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onAddVideo({
                    ...vidForm,
                    id: `vid-${Date.now()}`,
                    views: 'New',
                    isFeatured: true,
                    createdAt: new Date().toISOString().slice(0, 10),
                  });
                  setVidForm({ title: '', category: 'Latest Updates', duration: '05:00', author: 'Traffic Rakshak Admin', url: '', thumbnail: '', description: '', is3D: false });
                  onNotify?.('New video published live to Traffic Rakshak!');
                }}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <h4 className="font-bold text-sm flex items-center gap-1.5"><Plus className="w-4 h-4 text-blue-600" /> Upload Video (Cloudinary / GitHub / YouTube Embed URL)</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input required placeholder="Video Title" value={vidForm.title} onChange={(e) => setVidForm({ ...vidForm, title: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <select value={vidForm.category} onChange={(e) => setVidForm({ ...vidForm, category: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <option>Latest Updates</option>
                    <option>Safety Drills</option>
                    <option>Weather & Night</option>
                    <option>Emergency</option>
                    <option>Rules & Law</option>
                  </select>
                  <input required placeholder="Video URL (Cloudinary / GitHub .mp4 / YT embed)" value={vidForm.url} onChange={(e) => setVidForm({ ...vidForm, url: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <input placeholder="Thumbnail Image URL (Cloudinary / GitHub)" value={vidForm.thumbnail} onChange={(e) => setVidForm({ ...vidForm, thumbnail: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                </div>
                <textarea rows={2} placeholder="Description" value={vidForm.description} onChange={(e) => setVidForm({ ...vidForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input type="checkbox" checked={vidForm.is3D} onChange={(e) => setVidForm({ ...vidForm, is3D: e.target.checked })} />
                    Mark as 3D Animated Video
                  </label>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">Publish Video Live</button>
                </div>
              </form>
              <div className="space-y-2">
                {videos.map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold truncate">{v.title}</p>
                      <p className="text-slate-500">{v.category} • {v.url?.slice(0, 55)}...</p>
                    </div>
                    <button onClick={() => onDeleteVideo(v.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'pdfs' && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onAddPdf({
                    id: `pdf-${Date.now()}`,
                    title: pdfForm.title,
                    subtitle: pdfForm.subtitle || 'Admin Uploaded Book',
                    category: pdfForm.category,
                    author: pdfForm.author,
                    coverColor: 'from-violet-600 to-indigo-900',
                    pdfUrl: pdfForm.pdfUrl,
                    totalPages: 1,
                    description: pdfForm.description,
                    pages: [{
                      chapter: 'Chapter 1',
                      title: pdfForm.chapterTitle || pdfForm.title,
                      hindi: '',
                      content: pdfForm.chapterContent || pdfForm.description,
                      tip: 'Uploaded via Traffic Rakshak Admin Panel.',
                    }],
                  });
                  setPdfForm({ title: '', subtitle: '', category: 'Official Guide', author: 'Traffic Rakshak', pdfUrl: '', description: '', chapterTitle: '', chapterContent: '' });
                  onNotify?.('PDF Book published live!');
                }}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <h4 className="font-bold text-sm">Upload PDF Book (GitHub Raw / Cloudinary Link + Book Chapter)</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input required placeholder="Book Title" value={pdfForm.title} onChange={(e) => setPdfForm({ ...pdfForm, title: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <input placeholder="PDF URL (GitHub raw / Cloudinary)" value={pdfForm.pdfUrl} onChange={(e) => setPdfForm({ ...pdfForm, pdfUrl: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <input placeholder="Subtitle" value={pdfForm.subtitle} onChange={(e) => setPdfForm({ ...pdfForm, subtitle: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <input placeholder="Category" value={pdfForm.category} onChange={(e) => setPdfForm({ ...pdfForm, category: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                </div>
                <textarea rows={2} required placeholder="Book reader summary / chapter content..." value={pdfForm.chapterContent} onChange={(e) => setPdfForm({ ...pdfForm, chapterContent: e.target.value, description: e.target.value })} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Publish PDF Book</button>
              </form>
              <div className="space-y-2">
                {pdfBooks.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                    <div>
                      <p className="font-bold">{b.title}</p>
                      <p className="text-slate-500">{b.category} • {b.pdfUrl || 'Interactive Book Pages'}</p>
                    </div>
                    <button onClick={() => onDeletePdf(b.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'notices' && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onAddNotice({
                    ...notForm,
                    id: `not-${Date.now()}`,
                    date: new Date().toISOString().slice(0, 10),
                  });
                  setNotForm({ type: 'case-study', state: 'Uttar Pradesh', location: '', severity: 'High', title: '', summary: '', lesson: '', animationType: 'fog-collision', videoUrl: '' });
                  onNotify?.('Notice / Case Study published live!');
                }}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
              >
                <h4 className="font-bold text-sm">Publish Awareness Notice or Animated Case Study</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input required placeholder="Case Study / Notice Title" value={notForm.title} onChange={(e) => setNotForm({ ...notForm, title: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <input placeholder="State / Location" value={notForm.state} onChange={(e) => setNotForm({ ...notForm, state: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                  <select value={notForm.animationType} onChange={(e) => setNotForm({ ...notForm, animationType: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <option value="fog-collision">Fog Collision Animation</option>
                    <option value="ghat-brake">Ghat Braking Animation</option>
                    <option value="intersection-t">Intersection Red-Light Animation</option>
                    <option value="helmet-shield">Helmet Safety Animation</option>
                  </select>
                  <input placeholder="Animated Video URL (optional)" value={notForm.videoUrl} onChange={(e) => setNotForm({ ...notForm, videoUrl: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                </div>
                <textarea required rows={2} placeholder="Incident summary..." value={notForm.summary} onChange={(e) => setNotForm({ ...notForm, summary: e.target.value })} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                <input required placeholder="Key Safety Lesson" value={notForm.lesson} onChange={(e) => setNotForm({ ...notForm, lesson: e.target.value })} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold">Publish to Notice Board</button>
              </form>
              <div className="space-y-2">
                {notices.map((n) => (
                  <div key={n.id} className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                    <div>
                      <p className="font-bold">{n.title}</p>
                      <p className="text-slate-500">{n.state} • {n.severity} • {n.date}</p>
                    </div>
                    <button onClick={() => onDeleteNotice(n.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'maps' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddMap({
                  stateCode: mapForm.stateCode.toUpperCase().slice(0, 2),
                  name: mapForm.name,
                  sizeMB: Number(mapForm.sizeMB) || 25,
                  highways: mapForm.highways.split(',').map((s) => s.trim()).filter(Boolean),
                  cities: mapForm.cities.split(',').map((s) => s.trim()).filter(Boolean),
                });
                setMapForm({ stateCode: '', name: '', sizeMB: 25, highways: '', cities: '' });
                onNotify?.('New state offline map pack added!');
              }}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
            >
              <h4 className="font-bold text-sm">Add / Upload State Offline Map Pack ({statesMaps.length} active)</h4>
              <div className="grid sm:grid-cols-3 gap-3">
                <input required placeholder="State Code (e.g. KL)" value={mapForm.stateCode} onChange={(e) => setMapForm({ ...mapForm, stateCode: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                <input required placeholder="State Name (e.g. Kerala)" value={mapForm.name} onChange={(e) => setMapForm({ ...mapForm, name: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                <input type="number" placeholder="Pack Size (MB)" value={mapForm.sizeMB} onChange={(e) => setMapForm({ ...mapForm, sizeMB: e.target.value })} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              </div>
              <input placeholder="Highways (comma separated e.g. NH-66, NH-544)" value={mapForm.highways} onChange={(e) => setMapForm({ ...mapForm, highways: e.target.value })} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              <input placeholder="Cities (comma separated e.g. Kochi, Trivandrum, Kozhikode)" value={mapForm.cities} onChange={(e) => setMapForm({ ...mapForm, cities: e.target.value })} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold">Publish Map Pack</button>
            </form>
          )}

          {tab === 'community' && (
            <div className="space-y-2.5">
              <h4 className="font-bold text-sm">Moderate Community Opinions ({communityPosts.length})</h4>
              {communityPosts.map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                  <div>
                    <p className="font-bold">{p.author} <span className="font-normal text-slate-500">• {p.location}</span></p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{p.message}</p>
                  </div>
                  <button onClick={() => onDeletePost(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
