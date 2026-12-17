const CACHE = 'dos-palmitas-v1';
const ARCHIVOS = [
    "./",
    "./index.html",
    "./CSS/App%20Petis.css",
    "./JavaScript/App%20Petis.js",
    "./img/palmitas.svg",
    "./fonts/DMSans.ttf",
    "./fonts/YoungSerif.ttf",
    "./manifest.webmanifest",
    "./iconos/icono-192.png"
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys()
            .then(ks => Promise.all(ks.filter(k => k.startsWith('dos-palmitas-') && k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Primero internet (para recibir tus cambios); sin conexión, la copia guardada
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith(
        fetch(e.request)
            .then(r => {
                if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
                return r;
            })
            .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
});
