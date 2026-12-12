// Generado por tools/gen-sw.mjs. No editar a mano.
const CACHE = "mioraculo-6527a3a87e";
const FILES = [
  "./",
  "./app.js",
  "./data/texts.js",
  "./engine/astro.js",
  "./engine/claude.js",
  "./engine/hd.js",
  "./engine/maya.js",
  "./engine/numerology.js",
  "./engine/profile.js",
  "./engine/reading.js",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./store.js",
  "./styles.css",
  "./vendor/astronomy.js"
];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).catch(() => caches.match("./"))));
});
