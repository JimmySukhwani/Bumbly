// Writes dist/sw.js after `vite build` (PLAN.md 12b): a small service worker so
// Bumbly opens and works with no internet after the first visit, and so it can
// be added to an iPad home screen.
//
// - Every file in dist/ is saved on the device when the worker installs.
// - The page itself (index.html) is fetched fresh when online, so a new version
//   shows up on the next visit; the saved copy is used only when offline.
// - The cache name carries a hash of the build, so each deploy replaces the
//   last one's files instead of piling up.
// - Google Fonts are saved the first time they load.
// - Nothing here touches localStorage, so kids' progress is never affected.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dist = join(root, 'dist');

// Not worth saving on the device: server-only files and the worker itself.
const SKIP = new Set(['sw.js', '_headers', '_redirects', 'robots.txt']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(dist)
  .map((p) => relative(dist, p).split(sep).join('/'))
  .filter((f) => !SKIP.has(f))
  .sort();

const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(dist, f)));
const version = hash.digest('hex').slice(0, 12);

const urls = files.map((f) => (f === 'index.html' ? '/' : `/${f}`));

const sw = `// Made by scripts/make-sw.mjs. Do not edit; it is rewritten on every build.
const CACHE = 'bumbly-${version}';
const FONTS = 'bumbly-fonts';
const FILES = ${JSON.stringify(urls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== FONTS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // The page: fresh when online, the saved copy when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('/', copy));
          return res;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  // Google Fonts: the saved copy if there is one, and refresh it in the background.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONTS).then((cache) =>
        cache.match(req).then((hit) => {
          const net = fetch(req)
            .then((res) => {
              if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
              return res;
            })
            .catch(() => hit);
          return hit || net;
        }),
      ),
    );
    return;
  }

  // Bumbly's own files: the saved copy first, then the network (and save it).
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((cache) => cache.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
`;

writeFileSync(join(dist, 'sw.js'), sw);
console.log(`sw.js: ${files.length} files saved for offline use (bumbly-${version})`);
