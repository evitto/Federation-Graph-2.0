// Offline support: always try the network first (so updates show up straight away), fall back to the cache.
const CACHE = "federation-graph-v3";
const SHELL = [
  "./",
  "index.html",
  "src/styles.css",
  "src/core.js",
  "src/prefs.js",
  "src/groups.js",
  "src/layout.js",
  "src/store.js",
  "src/dialogs.js",
  "src/github.js",
  "src/history.js",
  "src/theme.js",
  "src/richtext.js",
  "src/wires.js",
  "src/view.js",
  "src/interaction.js",
  "src/controls.js",
  "src/panel.js",
  "src/align.js",
  "src/editors.js",
  "src/toolbar.js",
  "src/png.js",
  "src/shortcuts.js",
  "src/wiring.js",
  "src/resizer.js",
  "src/mind.js",
  "src/boot.js",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  // leave everything that isn't a same-site GET alone (this includes the GitHub API calls used for sync)
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match("index.html")))
  );
});
