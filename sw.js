// Minimal service worker to enable PWA install on Android.
// This does not aggressively cache assets, hanya memastikan SW terdaftar.

self.addEventListener('install', (event) => {
  // Segera aktif tanpa menunggu reload berikutnya
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Bersihkan cache lama di masa depan jika diperlukan
  clients.claim();
});

self.addEventListener('fetch', () => {
  // Default: biarkan browser menangani semua request (network-first)
});

