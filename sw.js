/* QuizMaster public edition: service worker (works offline after the first visit).
   build.py fills in VERSION (changes with every build) and FILES (the 8 subject pages + icons).
   Strategy: show the saved copy at once (fast, offline), fetch a fresh copy in the
   background; a new build is used from the next visit, and the page shows an "Update" bar as soon as it is ready. Old caches are deleted. */
const VERSION = '055c7d8af9';
const CACHE = 'quizmaster-' + VERSION;
const FILES = ["./index.html", "./computer-science.html", "./pakistan-studies.html", "./mathematics.html", "./physics.html", "./chemistry.html", "./english.html", "./urdu.html", "./tarjuma-tul-quran.html", "./about.html", "./apple-touch-icon.png", "./cover-chemistry.webp", "./cover-computer-science.webp", "./cover-english.webp", "./cover-mathematics.webp", "./cover-pakistan-studies.webp", "./cover-physics.webp", "./cover-tarjuma-tul-quran.webp", "./cover-urdu.webp", "./favicon.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./manifest.webmanifest", "./privacy.html", "./terms.html"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('quizmaster-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;   // fonts, ads: browser handles
  e.respondWith(caches.open(CACHE).then(async c => {
    let saved = await c.match(req, { ignoreSearch: true });
    if (!saved && req.mode === 'navigate' && new URL(req.url).pathname.endsWith('/')) saved = await c.match('./index.html');   // site root
    const fresh = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => saved);
    return saved || fresh;
  }));
});
