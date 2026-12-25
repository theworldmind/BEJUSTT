/* Bejustt service worker — v112 */
const C = "bejustt-112";
const CORE = ["./", "magazine/", "join/", "app/", "studio/", "assets/style.css?v=112", "assets/site.js?v=112", "assets/i18n.js?v=112", "assets/earth.css?v=112", "assets/earth.js?v=112", "assets/earth/lights.jpg", "assets/earth/day.jpg", "assets/earth/clouds.jpg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", (e) => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;
  const put = (res) => { if (res && res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; };
  // the app's identity (manifest, icons): always fresh, so an installed app updates its icon by itself
  if (/manifest\.webmanifest$|\/assets\/(icon|app-icon|apple-touch|favicon|studio-)[^/]*$/.test(u.pathname)) { e.respondWith(fetch(r, { cache: "no-cache" }).then(put).catch(() => caches.match(r))); return; }
  // pages: always the newest from the network; the cache is only for when there is no network
  if (r.mode === "navigate") { e.respondWith(fetch(r, { cache: "no-cache" }).then(put).catch(() => caches.match(r).then((m) => m || caches.match("./")))); return; }
  // versioned files never change: cache first
  if (u.searchParams.has("v")) { e.respondWith(caches.match(r).then((m) => m || fetch(r).then(put))); return; }
  // everything else: show the cached copy instantly, refresh it in the background
  e.respondWith(caches.match(r).then((m) => { const f = fetch(r, { cache: "no-cache" }).then(put).catch(() => m); return m || f; }));
});
