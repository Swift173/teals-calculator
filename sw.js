const CACHE_NAME = 'teals-calc-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

// Generate valid PNG icons on the fly so Android WebAPK / Samsung Internet enables full App Install
function createPngIconResponse(size) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Pitch black background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // Emerald rounded border
  const pad = Math.round(size * 0.05);
  const radius = Math.round(size * 0.18);
  const w = size - pad * 2;
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = Math.max(4, Math.round(size * 0.035));
  ctx.beginPath();
  ctx.roundRect(pad, pad, w, w, radius);
  ctx.stroke();

  // Centered emerald dollar sign
  ctx.fillStyle = '#10b981';
  ctx.font = `900 ${Math.round(size * 0.52)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', size / 2, size / 2 + Math.round(size * 0.03));

  return canvas.convertToBlob({ type: 'image/png' }).then(
    (blob) => new Response(blob, { headers: { 'Content-Type': 'image/png' } })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.endsWith('icon-192.png')) {
    event.respondWith(createPngIconResponse(192));
    return;
  }
  if (url.pathname.endsWith('icon-512.png')) {
    event.respondWith(createPngIconResponse(512));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
