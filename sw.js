// App files: network first, so updates show at once. Recitation: kept on the device after the first listen.
const C = 'irtaqi-7', A = 'irtaqi-audio', F = ['./', 'app.css', 'app.js', 'learn.js', 'motion.js', 'cheer.js', 'kite.js', 'quran.js', 'hadith.js', 'readex-ar.woff2', 'readex-la.woff2', 'amiri-quran.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('irtaqi-') && x !== C && x !== A).map(x => caches.delete(x)))).then(() => clients.claim())));
async function audio(req) {
  const c = await caches.open(A); let r = await c.match(req.url);
  if (!r) { r = await fetch(req.url, { mode: 'cors', credentials: 'omit' }); if (r.status !== 200) return r; try { await c.put(req.url, r.clone()); } catch { /* storage full: play without keeping */ } }
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(), from = +m[1], to = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${b.byteLength}` } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${b.byteLength}` } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === 'https://everyayah.com') return e.respondWith(audio(e.request));
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))));
});
