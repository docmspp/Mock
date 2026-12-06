/* Offline support for MOCK Exam for LuLu.
   The page is fetched fresh when online (so updates arrive) and served from the cache when offline.
   Change VERSION whenever you upload new files. */
const VERSION = "lulu-2026-12-06";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-32.png", "icon-192.png", "icon-512.png", "maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put("index.html", c)); } return res; })
      .catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(r, c)); }
    return res;
  })));
});
