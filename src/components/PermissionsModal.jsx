import React, { useState } from 'react';
import { X, ShieldCheck, Bell, MapPin, Camera, HardDrive, CheckCircle2 } from 'lucide-react';

export default function PermissionsModal({ onClose, onNotify }) {
  const [status, setStatus] = useState({
    notifications: typeof Notification !== 'undefined' ? Notification.permission : 'default',
    location: 'prompt',
    storage: 'prompt',
    camera: 'prompt',
  });

  const requestNotifications = async () => {
    if (typeof Notification === 'undefined') {
      onNotify?.('Notifications not supported on this browser.');
      return;
    }
    const res = await Notification.requestPermission();
    setStatus((s) => ({ ...s, notifications: res }));
    onNotify?.(res === 'granted' ? 'Traffic alert notifications enabled!' : 'Notification permission declined.');
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      onNotify?.('Geolocation not supported.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        setStatus((s) => ({ ...s, location: 'granted' }));
        onNotify?.('GPS Location enabled for Offline Maps!');
      },
      () => {
        setStatus((s) => ({ ...s, location: 'denied' }));
        onNotify?.('Location permission denied.');
      }
    );
  };

  const requestStorage = async () => {
    if (navigator.storage?.persist) {
      const ok = await navigator.storage.persist();
      setStatus((s) => ({ ...s, storage: ok ? 'granted' : 'default' }));
      onNotify?.(ok ? 'Persistent Offline Vault storage locked!' : 'Browser kept temporary storage mode.');
    } else {
      setStatus((s) => ({ ...s, storage: 'granted' }));
      onNotify?.('Local Vault storage is ready.');
    }
  };

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((t) => t.stop());
      setStatus((s) => ({ ...s, camera: 'granted' }));
      onNotify?.('Camera access granted for DigiCloud scans!');
    } catch {
      setStatus((s) => ({ ...s, camera: 'denied' }));
      onNotify?.('Camera permission denied.');
    }
  };

  const items = [
    {
      key: 'notifications',
      title: 'Safety Alert Notifications',
      desc: 'Fog alerts, accident notices & live updates',
      icon: Bell,
      action: requestNotifications,
    },
    {
      key: 'location',
      title: 'Location (GPS)',
      desc: 'Accurate state detection & offline route navigation',
      icon: MapPin,
      action: requestLocation,
    },
    {
      key: 'storage',
      title: 'Offline Vault Storage',
      desc: 'Keep downloaded maps, PDFs & DigiCloud docs persistent',
      icon: HardDrive,
      action: requestStorage,
    },
    {
      key: 'camera',
      title: 'Camera & Media Access',
      desc: 'Scan DL/RC into DigiCloud & attach opinion photos',
      icon: Camera,
      action: requestCamera,
    },
  ];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-black text-white border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-white" />
            <div>
              <h3 className="font-extrabold text-base">App Permissions</h3>
              <p className="text-[11px] text-zinc-400">Enable essential permissions for full protection</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2.5">
          {items.map((item) => {
            const Icon = item.icon;
            const granted = status[item.key] === 'granted';
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm truncate">{item.title}</h4>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{item.desc}</p>
                  </div>
                </div>
                {granted ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Allowed
                  </span>
                ) : (
                  <button
                    onClick={item.action}
                    className="px-3 py-1.5 rounded-lg bg-black dark:bg-white text-white dark:text-black text-xs font-bold hover:opacity-85 shrink-0"
                  >
                    Allow
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-4 pb-4">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-black dark:bg-white text-white dark:text-black font-bold text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
