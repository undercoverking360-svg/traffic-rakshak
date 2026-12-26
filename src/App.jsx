import React, { useEffect, useState, useRef } from 'react';
import {
  Menu, X, Sun, Moon, Map, Shield, Heart, MessageCircle, Home, PlayCircle,
  BrainCircuit, BookOpen, Bell, Cloud, Car, Landmark, Users, Download,
  Check, Sparkles, Search, AlertTriangle, ChevronRight, ChevronLeft, Award, CheckCircle2,
  Bookmark, Trash2
} from 'lucide-react';
import {
  DEFAULT_USER_PROFILE, INITIAL_VIDEOS, INITIAL_PDF_BOOKS, INITIAL_NOTICES,
  INITIAL_SYMBOLS, QUIZ_TOPICS, INDIAN_STATES_MAPS, INITIAL_COMMUNITY_POSTS,
  INITIAL_CHAT_MESSAGES
} from './data/seedData.js';
import { getAllOfflineAssets, saveOfflineAsset, removeOfflineAsset } from './lib/offlineVault.js';
import {
  supabase, isSupabaseConfigured, fetchRemoteTable, insertRemoteRow,
  mapVideoFromDB, mapPdfFromDB, mapNoticeFromDB, mapMapFromDB,
  mapPostFromDB, mapChatFromDB, fetchUserProfileFromCloud, syncUserProfileToCloud
} from './lib/supabase.js';
import ScreenGuard from './components/ScreenGuard.jsx';
import SymbolSvg from './components/SymbolSvg.jsx';
import AnimatedCaseStudy from './components/AnimatedCaseStudy.jsx';
import VideoPlayerModal from './components/VideoPlayerModal.jsx';
import BookReaderModal from './components/BookReaderModal.jsx';
import DonateModal from './components/DonateModal.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import DigiCloudModal from './components/DigiCloudModal.jsx';
import VehicleCheckModal from './components/VehicleCheckModal.jsx';
import ChatCommunityModal from './components/ChatCommunityModal.jsx';
import OfflineMapsModal from './components/OfflineMapsModal.jsx';
import LinksModal from './components/LinksModal.jsx';
import AuthPage from './components/AuthPage.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import PermissionsModal from './components/PermissionsModal.jsx';
import OtaUpdateBanner, { CURRENT_VERSION_NAME } from './components/OtaUpdateBanner.jsx';

const loadLS = (key, fallback) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [dark, setDark] = useState(() => loadLS('tr_dark', true));
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Persisted App State (syncs instantly with Admin Panel)
  const [profile, setProfile] = useState(() => {
    const p = loadLS('tr_profile', DEFAULT_USER_PROFILE);
    if (!p || typeof p !== 'object' || p.name === 'Ritik Sharma') return DEFAULT_USER_PROFILE;
    return { ...DEFAULT_USER_PROFILE, ...p };
  });
  const [videos, setVideos] = useState(() => loadLS('tr_videos', INITIAL_VIDEOS));
  const [pdfBooks, setPdfBooks] = useState(() => loadLS('tr_pdfs', INITIAL_PDF_BOOKS));
  const [notices, setNotices] = useState(() => loadLS('tr_notices', INITIAL_NOTICES));
  const [statesMaps, setStatesMaps] = useState(() => loadLS('tr_maps', INDIAN_STATES_MAPS));
  const [communityPosts, setCommunityPosts] = useState(() => loadLS('tr_posts', INITIAL_COMMUNITY_POSTS));
  const [chatMessages, setChatMessages] = useState(() => loadLS('tr_chats', INITIAL_CHAT_MESSAGES));
  const [favVideos, setFavVideos] = useState(() => loadLS('tr_fav_vids', ['vid-1']));
  const [favPdfs, setFavPdfs] = useState(() => loadLS('tr_fav_pdfs', ['pdf-1']));
  const [offlineAssets, setOfflineAssets] = useState([]);
  const [downloadingId, setDownloadingId] = useState('');

  // Filters & Topic Quiz State
  const [searchQuery, setSearchQuery] = useState('');
  const [videoCat, setVideoCat] = useState('All');
  const videoCatBarRef = useRef(null);
  const [symbolCat, setSymbolCat] = useState('All');
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [activeTopicIdx, setActiveTopicIdx] = useState(0);
  const [completedTopics, setCompletedTopics] = useState(() => loadLS('tr_completed_topics', []));
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPicked, setQuizPicked] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const offlineIds = offlineAssets.map((a) => a.id);

  // Modals
  const [playingVideo, setPlayingVideo] = useState(null);
  const [readingBook, setReadingBook] = useState(null);
  const [modal, setModal] = useState(null); // 'donate'|'profile'|'digicloud'|'vehicle'|'chat'|'opinion'|'maps'|'links'|'fav-vids'|'fav-pdfs'|'vault'
  const [otaTrigger, setOtaTrigger] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('tr_dark', JSON.stringify(dark));
  }, [dark]);

  useEffect(() => {
    const cleanForCache = String(profile?.avatar || '').startsWith('data:image/')
      ? { ...profile, avatar: DEFAULT_USER_PROFILE.avatar }
      : profile;
    localStorage.setItem('tr_profile', JSON.stringify(cleanForCache));
  }, [profile]);
  useEffect(() => { localStorage.setItem('tr_videos', JSON.stringify(videos)); }, [videos]);
  useEffect(() => { localStorage.setItem('tr_pdfs', JSON.stringify(pdfBooks)); }, [pdfBooks]);
  useEffect(() => { localStorage.setItem('tr_notices', JSON.stringify(notices)); }, [notices]);
  useEffect(() => { localStorage.setItem('tr_maps', JSON.stringify(statesMaps)); }, [statesMaps]);
  useEffect(() => { localStorage.setItem('tr_posts', JSON.stringify(communityPosts)); }, [communityPosts]);
  useEffect(() => { localStorage.setItem('tr_chats', JSON.stringify(chatMessages)); }, [chatMessages]);
  useEffect(() => { localStorage.setItem('tr_fav_vids', JSON.stringify(favVideos)); }, [favVideos]);
  useEffect(() => { localStorage.setItem('tr_fav_pdfs', JSON.stringify(favPdfs)); }, [favPdfs]);
  useEffect(() => { localStorage.setItem('tr_completed_topics', JSON.stringify(completedTopics)); }, [completedTopics]);

  useEffect(() => {
    getAllOfflineAssets().then(setOfflineAssets).catch(() => {});
  }, []);

  // Live Supabase Sync + Cloud Profile Hydration on App Load
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    (async () => {
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        if (active && data?.session?.user) {
          setIsAuthenticated(true);
          const cloudProf = await fetchUserProfileFromCloud(data.session.user);
          if (active && cloudProf) setProfile(cloudProf);
        } else if (active) {
          setIsAuthenticated(false);
          localStorage.removeItem('tr_auth');
        }
      }
      const [vids, pdfs, nots, maps, posts, chats] = await Promise.all([
        fetchRemoteTable('videos', 'created_at', false),
        fetchRemoteTable('pdf_books', 'created_at', false),
        fetchRemoteTable('notices', 'published_date', false),
        fetchRemoteTable('offline_maps', 'state_name', true),
        fetchRemoteTable('community_posts', 'created_at', false),
        fetchRemoteTable('chat_messages', 'created_at', true),
      ]);
      if (!active) return;
      if (Array.isArray(vids) && vids.length > 0) setVideos(vids.map(mapVideoFromDB));
      if (Array.isArray(pdfs) && pdfs.length > 0) setPdfBooks(pdfs.map(mapPdfFromDB));
      if (Array.isArray(nots) && nots.length > 0) setNotices(nots.map(mapNoticeFromDB));
      if (Array.isArray(maps) && maps.length > 0) setStatesMaps(maps.map(mapMapFromDB));
      if (Array.isArray(posts) && posts.length > 0) setCommunityPosts(posts.map(mapPostFromDB));
      if (Array.isArray(chats) && chats.length > 0) setChatMessages(chats.map(mapChatFromDB));
    })();
    return () => { active = false; };
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const toggleFavVideo = (id) => {
    setFavVideos((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    notify(favVideos.includes(id) ? 'Removed from Favorite Videos' : 'Added to Favorite Videos ❤️');
  };

  const toggleFavPdf = (id) => {
    setFavPdfs((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    notify(favPdfs.includes(id) ? 'Removed from Favorite PDFs' : 'Added to Favorite PDFs ❤️');
  };

  const handleSaveOffline = async (item, type = 'media') => {
    const exists = offlineIds.includes(item.id);
    if (exists) {
      await removeOfflineAsset(item.id);
      setOfflineAssets((prev) => prev.filter((a) => a.id !== item.id));
      notify('Removed from in-app Offline Vault.');
      return;
    }

    setDownloadingId(item.id);
    notify(`Downloading "${item.title || item.nameEn}" into app...`);
    try {
      let blob = null;
      let sizeBytes = 0;
      const sourceUrl = type === 'video' ? item.url : type === 'pdf' ? item.pdfUrl : '';

      const isYouTube = sourceUrl?.includes('youtube.com') || sourceUrl?.includes('youtu.be');
      if (sourceUrl && !isYouTube) {
        try {
          const res = await fetch(sourceUrl);
          if (res.ok) {
            blob = await res.blob();
            sizeBytes = blob.size;
          }
        } catch {
          // CORS or network fallback
        }
      }

      if (!blob && type === 'pdf' && Array.isArray(item.pages) && item.pages.length > 0) {
        const textContent = item.pages
          .map((p, i) => `Page ${i + 1}: ${p.chapter} - ${p.title}\n${p.hindi || ''}\n\n${p.content}\n\nTip: ${p.tip || ''}`)
          .join('\n\n---\n\n');
        blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        sizeBytes = blob.size;
      }

      const asset = {
        id: item.id,
        type,
        title: item.title || item.nameEn,
        sizeBytes,
        blob,
        data: item,
      };
      await saveOfflineAsset(asset);
      setOfflineAssets((prev) => [asset, ...prev.filter((a) => a.id !== item.id)]);
      const mbLabel = sizeBytes > 0 ? ` (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB)` : '';
      notify(`Downloaded & locked in App Vault${mbLabel}! 🔒`);
    } finally {
      setDownloadingId('');
    }
  };

  const currentTopic = QUIZ_TOPICS[activeTopicIdx] || QUIZ_TOPICS[0];
  const currentTopicQuestions = currentTopic.questions;

  const selectTopic = (idx) => {
    setActiveTopicIdx(idx);
    setQuizIndex(0);
    setQuizPicked(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const handleQuizAnswer = (idx) => {
    if (quizPicked !== null) return;
    setQuizPicked(idx);
    if (idx === currentTopicQuestions[quizIndex].answer) setQuizScore((s) => s + 1);
  };

  const nextQuestion = () => {
    if (quizIndex + 1 >= currentTopicQuestions.length) {
      setQuizDone(true);
      setCompletedTopics((prev) => (prev.includes(currentTopic.id) ? prev : [...prev, currentTopic.id]));
    } else {
      setQuizIndex((i) => i + 1);
      setQuizPicked(null);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizPicked(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const navTabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'videos', label: 'Videos', icon: PlayCircle },
    { id: 'revision', label: 'Revision', icon: BrainCircuit },
    { id: 'pdfs', label: 'PDF Books', icon: BookOpen },
    { id: 'notices', label: 'Notice Board', icon: Bell },
    { id: 'symbols', label: 'Yatayat Symbol', icon: Shield },
  ];

  const videoCategories = ['All', ...Array.from(new Set(videos.map((v) => v.category).filter(Boolean)))];

  const filteredVideos = videos.filter((v) => {
    const matchesCat = videoCat === 'All' || v.category === videoCat;
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const filteredSymbols = INITIAL_SYMBOLS.filter((s) => symbolCat === 'All' || s.category === symbolCat);

  const handleAuthSuccess = (userData) => {
    setProfile(userData);
    setIsAuthenticated(true);
    localStorage.setItem('tr_auth', JSON.stringify(true));
    notify(`Welcome, ${userData.name}!`);
  };

  const handleLogout = async () => {
    await supabase?.auth.signOut().catch(() => {});
    setIsAuthenticated(false);
    setProfile(DEFAULT_USER_PROFILE);
    localStorage.removeItem('tr_auth');
    localStorage.removeItem('tr_profile');
    setDrawerOpen(false);
    setModal(null);
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <ScreenGuard userName={profile.name} enabled>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 md:pb-8">
        {/* Top Header */}
        <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
            {/* Left: Hamburger + Brand */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="flex items-center gap-2 min-w-0 text-left"
              >
                <img src="./icon.svg" alt="Traffic Rakshak" className="w-9 h-9 rounded-xl shadow-md shrink-0" />
                <div className="min-w-0 hidden sm:block">
                  <h1 className="font-black text-base leading-tight tracking-tight bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-cyan-300 bg-clip-text text-transparent">
                    Traffic Rakshak
                  </h1>
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    भारत सड़क सुरक्षा शिक्षा
                  </p>
                </div>
              </button>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setDark((d) => !d)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition shrink-0"
                title="Toggle Dark / Light Mode"
              >
                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>

              <button
                onClick={() => setModal('maps')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 text-xs font-bold shrink-0"
                title="Offline Maps"
              >
                <Map className="w-4 h-4" />
                <span className="hidden lg:inline">Offline Maps</span>
              </button>

              <button
                onClick={() => setActiveTab('symbols')}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 text-xs font-bold shrink-0"
                title="Yatayat Symbols"
              >
                <Shield className="w-4 h-4" />
                <span className="hidden lg:inline">Symbols</span>
              </button>

              <button
                onClick={() => setModal('chat')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500/20 text-xs font-bold shrink-0"
                title="Chat & Community"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden md:inline">Community</span>
              </button>

              <button
                onClick={() => setModal('donate')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 text-white hover:opacity-95 text-xs font-bold shadow-md shadow-orange-500/20 shrink-0"
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span className="hidden sm:inline">Donate</span>
              </button>

              <button
                onClick={() => setModal('profile')}
                className="flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition shrink-0"
              >
                <img src={profile.avatar} alt={profile.name} className="w-7 h-7 rounded-full bg-white object-cover" />
                <span className="text-xs font-bold max-w-[78px] truncate hidden sm:inline">
                  {profile.name.split(' ')[0]}
                </span>
              </button>
            </div>
          </div>

          {/* Primary Desktop Tab Bar */}
          <div className="max-w-7xl mx-auto px-3 sm:px-5 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-800/70">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition ${
                    active
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/60 dark:bg-blue-950/30'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Live Safety Ticker */}
        <div className="bg-slate-900 text-amber-300 text-xs font-semibold py-1.5 overflow-hidden border-b border-slate-800">
          <div className="whitespace-nowrap inline-flex gap-10 animate-ticker">
            <span>🚨 National Emergency: 112 • Highway Helpline: 1033 • Ambulance: 108</span>
            <span>🛡️ Wear ISI Helmet & Rear Seatbelt — Save Lives Every Trip</span>
            <span>📚 Free Offline State Maps & Book-Mode PDFs Available in Traffic Rakshak</span>
            <span>🚨 National Emergency: 112 • Highway Helpline: 1033 • Ambulance: 108</span>
            <span>🛡️ Wear ISI Helmet & Rear Seatbelt — Save Lives Every Trip</span>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-5 space-y-6">
          {/* HOME SECTION */}
          {activeTab === 'home' && (
            <div className="space-y-6 animate-fade-in">
              {/* Hero Banner */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
                <div className="relative z-10 max-w-2xl space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-[11px] font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" /> India’s #1 Road Safety Education Platform
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black leading-tight">
                    Drive Smart. Stay Protected. <br className="hidden sm:block" />
                    Be a <span className="text-amber-300">Traffic Rakshak</span>.
                  </h2>
                  <p className="text-sm text-blue-100 leading-relaxed">
                    Latest 3D animated traffic lessons, Book-Mode PDF guides, Interactive DL Revision Quizzes, State-wise Offline Maps, Yatayat Symbols & Private DigiCloud Vault.
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <button onClick={() => setActiveTab('videos')} className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5">
                      <PlayCircle className="w-4 h-4" /> Watch Latest Videos
                    </button>
                    <button onClick={() => setModal('digicloud')} className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5">
                      <Cloud className="w-4 h-4" /> Open DigiCloud
                    </button>
                  </div>
                </div>
                <div className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 animate-float-slow opacity-90">
                  <img src="./icon.svg" alt="Shield" className="w-44 h-44 drop-shadow-2xl" />
                </div>
              </div>

              {/* Quick Feature Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Offline Maps', desc: `${statesMaps.length} States Ready`, icon: Map, color: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400', action: () => setModal('maps') },
                  { label: 'Vehicle Verify', desc: 'RTO & Challan Info', icon: Car, color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', action: () => setModal('vehicle') },
                  { label: 'DigiCloud Vault', desc: 'JSON Backup Ready', icon: Cloud, color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400', action: () => setModal('digicloud') },
                  { label: 'DL Mock Quiz', desc: `${QUIZ_TOPICS.length} Topics • Chapters`, icon: Award, color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400', action: () => setActiveTab('revision') },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      onClick={card.action}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition text-left group"
                    >
                      <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3 group-hover:scale-110 transition`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-sm">{card.label}</h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{card.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Latest Update Videos Feed */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-lg flex items-center gap-2">
                    <PlayCircle className="w-5 h-5 text-blue-600" /> Latest Educational Videos
                  </h3>
                  <button onClick={() => setActiveTab('videos')} className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 hover:underline">
                    View All <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {videos.slice(0, 3).map((vid) => (
                    <div
                      key={vid.id}
                      onClick={() => setPlayingVideo(vid)}
                      className="group cursor-pointer rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition shadow-sm"
                    >
                      <div className="relative aspect-video bg-slate-800 overflow-hidden">
                        <img
                          src={vid.thumbnail || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80'}
                          alt={vid.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-bold">
                          {vid.duration}
                        </span>
                        {vid.is3D && (
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" /> 3D
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">{vid.category}</p>
                        <h4 className="font-bold text-sm mt-1 line-clamp-2">{vid.title}</h4>
                        <p className="text-xs text-slate-500 mt-1.5">{vid.author} • {vid.views} views</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIDEOS SECTION */}
          {activeTab === 'videos' && (
            <div className="space-y-4 animate-fade-in">
              {/* Professional Horizontal Category Scroll Bar above Videos Library */}
              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => videoCatBarRef.current?.scrollBy({ left: -180, behavior: 'smooth' })}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
                  aria-label="Scroll categories left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div
                  ref={videoCatBarRef}
                  className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth px-1"
                >
                  {videoCategories.map((cat) => {
                    const count = cat === 'All' ? videos.length : videos.filter((v) => v.category === cat).length;
                    const active = videoCat === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setVideoCat(cat)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition flex items-center gap-1.5 shrink-0 ${
                          active
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>{cat}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                            active ? 'bg-white/25 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => videoCatBarRef.current?.scrollBy({ left: 180, behavior: 'smooth' })}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0"
                  aria-label="Scroll categories right"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">
                    Videos Library {videoCat !== 'All' ? `• ${videoCat}` : ''}
                  </h2>
                  <p className="text-xs text-slate-500">Tap any video to watch or save securely in Offline App Vault</p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search lessons..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVideos.map((vid) => {
                  const isFav = favVideos.includes(vid.id);
                  const isOff = offlineIds.includes(vid.id);
                  return (
                    <div key={vid.id} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col">
                      <div onClick={() => setPlayingVideo(vid)} className="relative aspect-video bg-slate-800 cursor-pointer overflow-hidden">
                        <img src={vid.thumbnail || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80'} alt={vid.title} className="w-full h-full object-cover" />
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold">{vid.duration}</span>
                        {vid.is3D && <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-purple-600 text-white text-[10px] font-bold">3D Animated</span>}
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div onClick={() => setPlayingVideo(vid)} className="cursor-pointer">
                          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400">{vid.category}</span>
                          <h3 className="font-bold text-sm mt-0.5">{vid.title}</h3>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{vid.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button onClick={() => toggleFavVideo(vid.id)} className={`flex items-center gap-1 text-xs font-semibold ${isFav ? 'text-pink-600' : 'text-slate-500'}`}>
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} /> {isFav ? 'Saved' : 'Fav'}
                          </button>
                          <button disabled={downloadingId === vid.id} onClick={() => handleSaveOffline(vid, 'video')} className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${isOff ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white disabled:opacity-60'}`}>
                            {isOff ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                            {downloadingId === vid.id ? '...' : isOff ? 'Downloaded' : 'Download'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* REVISION SECTION (Topic / Chapter-wise Quiz with Green Completion) */}
          {activeTab === 'revision' && (
            <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
              <div className="text-center">
                <h2 className="text-2xl font-black">Interactive DL Revision Quiz</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Topic-wise Bilingual Mock Test • Completed chapters turn green ({completedTopics.length}/{QUIZ_TOPICS.length} done)
                </p>
              </div>

              {/* Topic / Chapter Cards Grid */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                {QUIZ_TOPICS.map((topic, idx) => {
                  const isCompleted = completedTopics.includes(topic.id);
                  const isActive = idx === activeTopicIdx;
                  return (
                    <button
                      key={topic.id}
                      onClick={() => selectTopic(idx)}
                      className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between gap-2 ${
                        isCompleted
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                          : isActive
                          ? 'bg-blue-600/10 border-blue-600 text-slate-900 dark:text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            isCompleted ? 'bg-emerald-600 text-white' : isActive ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}>
                            {topic.chapter}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">{topic.questions.length} Qs</span>
                        </div>
                        <p className="font-extrabold text-sm mt-1 truncate">{topic.title}</p>
                        <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 truncate">{topic.titleHi}</p>
                      </div>
                      {isCompleted && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {quizDone ? (
                <div className="p-7 rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-500 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
                    <Award className="w-9 h-9" />
                  </div>
                  <div>
                    <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                      ✓ {currentTopic.chapter} Completed!
                    </span>
                    <h3 className="text-2xl font-black mt-2">{currentTopic.title}</h3>
                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      Score: {quizScore} / {currentTopicQuestions.length}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                    <button onClick={resetQuiz} className="px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-sm">
                      Retry Chapter
                    </button>
                    {activeTopicIdx + 1 < QUIZ_TOPICS.length && (
                      <button
                        onClick={() => selectTopic(activeTopicIdx + 1)}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-1.5"
                      >
                        Next Topic: {QUIZ_TOPICS[activeTopicIdx + 1].chapter} <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-black uppercase text-blue-600 dark:text-blue-400">{currentTopic.chapter} Topic</span>
                      <h3 className="font-black text-base">{currentTopic.title}</h3>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 shrink-0">Score: {quizScore}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Question {quizIndex + 1} of {currentTopicQuestions.length}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{ width: `${((quizIndex + 1) / currentTopicQuestions.length) * 100}%` }}
                    />
                  </div>
                  <h4 className="text-lg font-extrabold">{currentTopicQuestions[quizIndex].q}</h4>
                  <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">{currentTopicQuestions[quizIndex].hi}</p>
                  <div className="space-y-2.5 pt-2">
                    {currentTopicQuestions[quizIndex].options.map((opt, idx) => {
                      const isCorrect = idx === currentTopicQuestions[quizIndex].answer;
                      const picked = quizPicked === idx;
                      let style = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-500';
                      if (quizPicked !== null) {
                        if (isCorrect) style = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300';
                        else if (picked) style = 'bg-red-50 dark:bg-red-950/50 border-red-500 text-red-700 dark:text-red-300';
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() => handleQuizAnswer(idx)}
                          className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-semibold transition flex items-center justify-between ${style}`}
                        >
                          <span>{opt}</span>
                          {quizPicked !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                        </button>
                      );
                    })}
                  </div>
                  {quizPicked !== null && (
                    <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-xs text-slate-700 dark:text-slate-200 space-y-2">
                      <p><strong>Explanation:</strong> {currentTopicQuestions[quizIndex].explanation}</p>
                      <button onClick={nextQuestion} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold">
                        {quizIndex + 1 >= currentTopicQuestions.length ? 'Finish Topic & Mark Green ✓' : 'Next Question →'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* PDF BOOKS SECTION */}
          {activeTab === 'pdfs' && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl font-black">PDF Books Library (Book Reading Mode)</h2>
                <p className="text-xs text-slate-500">Flip through pages like a real printed textbook — save offline inside the app</p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {pdfBooks.map((book) => {
                  const isFav = favPdfs.includes(book.id);
                  const isOff = offlineIds.includes(book.id);
                  return (
                    <div key={book.id} className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                      <div
                        onClick={() => setReadingBook(book)}
                        className={`h-44 p-5 bg-gradient-to-br ${book.coverColor || 'from-blue-600 to-indigo-900'} text-white cursor-pointer flex flex-col justify-between relative book-page-shadow`}
                      >
                        <span className="self-start px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">{book.category}</span>
                        <div>
                          <h3 className="font-black text-lg leading-snug">{book.title}</h3>
                          <p className="text-xs text-white/80 mt-1">{book.subtitle}</p>
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <p className="text-xs text-slate-600 dark:text-slate-400">{book.description}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                          <button onClick={() => setReadingBook(book)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" /> Read Book
                          </button>
                          <div className="flex items-center gap-2">
                            <button onClick={() => toggleFavPdf(book.id)} className={isFav ? 'text-pink-600' : 'text-slate-400'}>
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                            <button disabled={downloadingId === book.id} onClick={() => handleSaveOffline(book, 'pdf')} className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${isOff ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'}`}>
                              {isOff ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                              {downloadingId === book.id ? '...' : isOff ? 'Saved' : 'Download'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* NOTICE BOARD & ACCIDENT CASE STUDIES */}
          {activeTab === 'notices' && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl font-black">Notice Board & All-India Accident Case Studies</h2>
                <p className="text-xs text-slate-500">Animated visual analysis of real-world driving mistakes and awareness drives</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {notices.map((not) => (
                  <div key={not.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400">
                        <AlertTriangle className="w-3 h-3" /> {not.severity} • {not.state}
                      </span>
                      <span className="text-slate-500">{not.date}</span>
                    </div>
                    {not.imageUrl ? (
                      <img
                        src={not.imageUrl}
                        alt={not.title}
                        className="w-full h-44 object-cover rounded-xl border border-slate-200 dark:border-slate-800"
                      />
                    ) : (
                      <AnimatedCaseStudy type={not.animationType} />
                    )}
                    <h3 className="font-extrabold text-base">{not.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{not.summary}</p>
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border-l-4 border-emerald-500 text-xs text-emerald-900 dark:text-emerald-200">
                      <strong>Safety Lesson:</strong> {not.lesson}
                    </div>
                    {not.videoUrl && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setPlayingVideo({ id: not.id, title: not.title, category: 'Case Study', author: not.state, views: 'Notice', duration: '03:00', url: not.videoUrl, description: not.summary, is3D: true })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
                        >
                          <PlayCircle className="w-3.5 h-3.5" /> Play Case Study Video
                        </button>
                        <button
                          disabled={downloadingId === not.id}
                          onClick={() => handleSaveOffline({ id: not.id, title: not.title, category: 'Case Study', author: not.state, url: not.videoUrl, description: not.summary }, 'video')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                            offlineIds.includes(not.id) ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        >
                          {offlineIds.includes(not.id) ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                          {downloadingId === not.id ? '...' : offlineIds.includes(not.id) ? 'Downloaded' : 'Download'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* YATAYAT SYMBOLS */}
          {activeTab === 'symbols' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black">Yatayat Symbols (यातायात चिह्न)</h2>
                  <p className="text-xs text-slate-500">High-definition vector signs — tap any sign for animated explanation</p>
                </div>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {['All', 'Mandatory', 'Cautionary', 'Informatory'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSymbolCat(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        symbolCat === cat
                          ? 'bg-blue-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredSymbols.map((sym) => (
                  <button
                    key={sym.id}
                    onClick={() => setSelectedSymbol(sym)}
                    className="group p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center shadow-sm"
                  >
                    <div className="group-hover:scale-110 transition-transform duration-300">
                      <SymbolSvg code={sym.code} size={78} />
                    </div>
                    <h3 className="font-black text-sm mt-3">{sym.nameEn}</h3>
                    <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">{sym.nameHi}</p>
                    <span className="mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {sym.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 grid grid-cols-5">
          {navTabs.slice(0, 5).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 flex flex-col items-center gap-0.5 text-[10px] font-bold ${
                  active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>

        {/* LEFT HAMBURGER DRAWER */}
        {drawerOpen && (
          <div className="fixed inset-0 z-[75] flex animate-fade-in">
            <div onClick={() => setDrawerOpen(false)} className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" />
            <aside className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
              <div className="p-5 bg-gradient-to-br from-blue-700 to-indigo-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={profile.avatar} alt={profile.name} className="w-11 h-11 rounded-full border-2 border-white bg-white object-cover" />
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm truncate">{profile.name}</p>
                    <p className="text-[11px] text-blue-200 truncate">{profile.district}, {profile.state}</p>
                  </div>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg bg-white/15">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {[
                  { label: 'DigiCloud (Docs + JSON)', icon: Cloud, color: 'text-cyan-500', action: () => setModal('digicloud') },
                  { label: `Favorite Videos (${favVideos.length})`, icon: Heart, color: 'text-pink-500', action: () => setModal('fav-vids') },
                  { label: `Favorite PDFs (${favPdfs.length})`, icon: Bookmark, color: 'text-amber-500', action: () => setModal('fav-pdfs') },
                  { label: 'Vehicle No. Verification', icon: Car, color: 'text-emerald-500', action: () => setModal('vehicle') },
                  { label: 'Traffic Important Links', icon: Landmark, color: 'text-indigo-500', action: () => setModal('links') },
                  { label: 'Share Your Opinion', icon: Users, color: 'text-blue-500', action: () => setModal('opinion') },
                  { label: `Offline Vault (${offlineIds.length})`, icon: Download, color: 'text-teal-500', action: () => setModal('vault') },
                  { label: 'App Permissions', icon: Shield, color: 'text-zinc-500 dark:text-zinc-300', action: () => setModal('permissions') },
                  { label: `Check Update (v${CURRENT_VERSION_NAME})`, icon: Sparkles, color: 'text-emerald-500', action: () => setOtaTrigger((n) => n + 1) },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      onClick={() => { setDrawerOpen(false); item.action(); }}
                      className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition text-left"
                    >
                      <Icon className={`w-5 h-5 ${item.color}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold text-xs hover:opacity-90"
                >
                  Logout / Switch Account
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Symbol Detail Modal */}
        {selectedSymbol && (
          <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 text-center space-y-4 relative shadow-2xl">
              <button onClick={() => setSelectedSymbol(null)} className="absolute top-3.5 right-3.5 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
              <div className="mx-auto inline-block animate-float-slow">
                <SymbolSvg code={selectedSymbol.code} size={120} />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                  {selectedSymbol.category}
                </span>
                <h3 className="text-2xl font-black mt-2">{selectedSymbol.nameEn}</h3>
                <p className="text-base font-bold text-amber-600 dark:text-amber-400">{selectedSymbol.nameHi}</p>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedSymbol.rule}</p>
              <button
                onClick={() => handleSaveOffline(selectedSymbol, 'symbol')}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-1.5"
              >
                {offlineIds.includes(selectedSymbol.id) ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                {offlineIds.includes(selectedSymbol.id) ? 'Saved in Offline Vault' : 'Save Symbol Offline'}
              </button>
            </div>
          </div>
        )}

        {/* Favorites / Offline Vault Simple Drawers */}
        {(modal === 'fav-vids' || modal === 'fav-pdfs' || modal === 'vault') && (
          <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-fade-in">
            <div className="w-full max-w-lg max-h-[82vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
                <h3 className="font-extrabold text-base">
                  {modal === 'fav-vids' ? 'Favorite Videos' : modal === 'fav-pdfs' ? 'Favorite PDF Books' : 'Offline App Vault (Locked)'}
                </h3>
                <button onClick={() => setModal(null)} className="p-1.5 rounded-lg bg-white/10"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {modal === 'fav-vids' && videos.filter((v) => favVideos.includes(v.id)).map((v) => (
                  <button key={v.id} onClick={() => { setModal(null); setPlayingVideo(v); }} className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:border-blue-500 border border-transparent text-left">
                    <div><p className="font-bold text-sm">{v.title}</p><p className="text-xs text-slate-500">{v.duration} • {v.category}</p></div>
                    <PlayCircle className="w-5 h-5 text-blue-500" />
                  </button>
                ))}
                {modal === 'fav-pdfs' && pdfBooks.filter((b) => favPdfs.includes(b.id)).map((b) => (
                  <button key={b.id} onClick={() => { setModal(null); setReadingBook(b); }} className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:border-blue-500 border border-transparent text-left">
                    <div><p className="font-bold text-sm">{b.title}</p><p className="text-xs text-slate-500">{b.category}</p></div>
                    <BookOpen className="w-5 h-5 text-emerald-500" />
                  </button>
                ))}
                {modal === 'vault' && (
                  offlineAssets.length === 0 ? (
                    <p className="text-center text-sm text-slate-500 py-8">No offline items yet. Tap Download on any video, PDF, or symbol.</p>
                  ) : (
                    offlineAssets.map((asset) => (
                      <div key={asset.id} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs">
                        <button
                          onClick={() => {
                            setModal(null);
                            if (asset.type === 'video') setPlayingVideo(asset.data);
                            else if (asset.type === 'pdf') setReadingBook(asset.data);
                            else if (asset.type === 'symbol') setSelectedSymbol(asset.data);
                          }}
                          className="text-left flex-1 min-w-0"
                        >
                          <p className="font-bold text-sm truncate">🔒 {asset.title || asset.id}</p>
                          <p className="text-[11px] text-slate-500">
                            {asset.type?.toUpperCase()} {asset.sizeBytes > 0 ? `• ${(asset.sizeBytes / (1024 * 1024)).toFixed(2)} MB` : '• Saved in App'}
                          </p>
                        </button>
                        <button onClick={() => handleSaveOffline({ id: asset.id })} className="p-1.5 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* Active Feature Modals */}
        {playingVideo && (
          <VideoPlayerModal
            video={playingVideo}
            isFav={favVideos.includes(playingVideo.id)}
            isOffline={offlineIds.includes(playingVideo.id)}
            isDownloading={downloadingId === playingVideo.id}
            onToggleFav={toggleFavVideo}
            onDownloadOffline={(v) => handleSaveOffline(v, 'video')}
            onClose={() => setPlayingVideo(null)}
          />
        )}
        {readingBook && (
          <BookReaderModal
            book={readingBook}
            isFav={favPdfs.includes(readingBook.id)}
            isOffline={offlineIds.includes(readingBook.id)}
            isDownloading={downloadingId === readingBook.id}
            onToggleFav={toggleFavPdf}
            onDownloadOffline={(b) => handleSaveOffline(b, 'pdf')}
            onClose={() => setReadingBook(null)}
          />
        )}
        {modal === 'donate' && <DonateModal onClose={() => setModal(null)} />}
        {modal === 'profile' && (
          <ProfileModal
            profile={profile}
            onSave={async (p, avatarBlob) => {
              const res = await syncUserProfileToCloud(p, avatarBlob);
              if (!res.savedToCloud) {
                throw new Error(res.error || 'Please Login first to save photo on Supabase.');
              }
              setProfile(res.profile);
              notify(
                res.storageMode === 'storage-bucket'
                  ? 'Compressed photo uploaded to Supabase Storage!'
                  : 'Profile saved to Supabase Cloud!'
              );
            }}
            onClose={() => setModal(null)}
          />
        )}
        {modal === 'digicloud' && <DigiCloudModal onClose={() => setModal(null)} onNotify={notify} />}
        {modal === 'vehicle' && <VehicleCheckModal onClose={() => setModal(null)} />}
        {modal === 'maps' && <OfflineMapsModal states={statesMaps} onClose={() => setModal(null)} onNotify={notify} />}
        {modal === 'links' && <LinksModal onClose={() => setModal(null)} />}
        {modal === 'permissions' && <PermissionsModal onClose={() => setModal(null)} onNotify={notify} />}
        {(modal === 'chat' || modal === 'opinion') && (
          <ChatCommunityModal
            userProfile={profile}
            initialTab={modal === 'opinion' ? 'opinion' : 'chat'}
            chatMessages={chatMessages}
            communityPosts={communityPosts}
            onSendChat={async (text) => {
              const localMsg = { id: `m-${Date.now()}`, sender: profile.name, text, time: 'Just now', isBot: false };
              setChatMessages((prev) => [...prev, localMsg]);
              if (isSupabaseConfigured) {
                const { data } = await insertRemoteRow('chat_messages', { sender_name: profile.name, message: text, is_bot: false });
                if (data) setChatMessages((prev) => prev.map((m) => m.id === localMsg.id ? mapChatFromDB(data) : m));
              }
            }}
            onPublishPost={async ({ message, link, image }) => {
              const localPost = {
                id: `post-${Date.now()}`,
                author: profile.name,
                avatar: profile.avatar,
                location: `${profile.district}, ${profile.state}`,
                message,
                link,
                image,
                likes: 1,
                time: 'Just now',
              };
              setCommunityPosts((prev) => [localPost, ...prev]);
              if (isSupabaseConfigured) {
                const { data, error } = await insertRemoteRow('community_posts', {
                  author_name: profile.name,
                  author_avatar: profile.avatar,
                  location: `${profile.district}, ${profile.state}`,
                  message,
                  link_url: link || null,
                  image_url: image || null,
                });
                if (data) setCommunityPosts((prev) => prev.map((p) => p.id === localPost.id ? mapPostFromDB(data) : p));
                if (error) console.warn('[Supabase] Post saved locally (login required for cloud RLS):', error.message);
              }
              notify('Opinion published to Traffic Rakshak Family!');
            }}
            onLikePost={(id) => setCommunityPosts((prev) => prev.map((p) => p.id === id ? { ...p, likes: p.likes + 1 } : p))}
            onClose={() => setModal(null)}
          />
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-4 z-[95] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-2xl animate-slide-up">
            {toast}
          </div>
        )}

        <OtaUpdateBanner
          repoSlug="undercoverking360-svg/traffic-rakshak"
          appTitle="Traffic Rakshak"
          manualTrigger={otaTrigger}
          onUpToDate={notify}
        />
      </div>
    </ScreenGuard>
  );
}
