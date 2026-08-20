/* sw.js — 领汇 E7 用车助手离线缓存（新版本自动清理旧缓存） */
const CACHE_NAME = 'e7-app-v2';
const VERSION = '2.0.0';

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/app.css',
  './js/config.js',
  './js/storage.js',
  './js/calculator.js',
  './js/calibration.js',
  './js/ledger.js',
  './js/statistics.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // 逐个缓存，避免单个失败中断整体
      for (const url of ASSETS) {
        try { await cache.add(url); } catch (_) {}
      }
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => {
        if (k !== CACHE_NAME) return caches.delete(k);
        return null;
      }))
    ).then(() => self.clients.claim())
  );
});

// 离线优先：缓存命中则返回缓存，否则走网络并回填缓存
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((resp) => {
      const copy = resp.clone();
      caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)).catch(() => {});
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});