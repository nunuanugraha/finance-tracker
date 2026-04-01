const CACHE_NAME = 'finance-tracker-v2'; // Naikkan versinya
const urlsToCache = [
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://cdn.jsdelivr.net/npm/xlsx/dist/xlsx.full.min.js'
];

// Install & Cache file
self.addEventListener('install', event => {
  self.skipWaiting(); // Paksa browser langsung pakai SW baru tanpa nunggu
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Bersihkan Cache versi lama (v1)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Strategi: Network-First (Ambil file baru dulu, kalau offline baru pakai Cache)
// Strategi: Network-First (Ambil file baru dulu, kalau offline baru pakai Cache)
self.addEventListener('fetch', event => {
  
  // PENGAMAN BARU: Abaikan request dari Chrome Extension atau skema non-HTTP lainnya
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Jika berhasil ambil dari server/lokal, simpan ke cache agar update
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });
        return response;
      })
      .catch(() => {
        // Jika gagal (karena offline), ambil dari cache
        return caches.match(event.request);
      })
  );
});