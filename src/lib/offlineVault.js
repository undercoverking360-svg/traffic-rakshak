// IndexedDB In-App Offline Vault (stores downloaded videos, 3D assets, PDFs, images, offline maps & DigiCloud docs strictly inside the app origin)
const DB_NAME = 'TrafficRakshakVault';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('offline_assets')) {
        db.createObjectStore('offline_assets', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('digicloud_docs')) {
        db.createObjectStore('digicloud_docs', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('offline_maps')) {
        db.createObjectStore('offline_maps', { keyPath: 'stateCode' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveOfflineAsset(asset) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_assets', 'readwrite');
    tx.objectStore('offline_assets').put({
      ...asset,
      savedAt: new Date().toISOString(),
    });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllOfflineAssets() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_assets', 'readonly');
    const req = tx.objectStore('offline_assets').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function getOfflineAssetById(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_assets', 'readonly');
    const req = tx.objectStore('offline_assets').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function removeOfflineAsset(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_assets', 'readwrite');
    tx.objectStore('offline_assets').delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveDigiDoc(doc) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('digicloud_docs', 'readwrite');
    tx.objectStore('digicloud_docs').put(doc);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllDigiDocs() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('digicloud_docs', 'readonly');
    const req = tx.objectStore('digicloud_docs').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteDigiDoc(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('digicloud_docs', 'readwrite');
    tx.objectStore('digicloud_docs').delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveOfflineMapPack(pack) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_maps', 'readwrite');
    tx.objectStore('offline_maps').put({
      ...pack,
      downloadedAt: new Date().toISOString(),
    });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllOfflineMaps() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_maps', 'readonly');
    const req = tx.objectStore('offline_maps').getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteOfflineMapPack(stateCode) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('offline_maps', 'readwrite');
    tx.objectStore('offline_maps').delete(stateCode);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}
