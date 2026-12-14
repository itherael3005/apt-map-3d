// 오프라인용 서비스 워커: 한 번 열면 화면·라이브러리·자료를 기기에 저장하고, 이후 인터넷 없이도 연다.
const V = 'apt3d-v10';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'lib/maplibre-gl.js', 'lib/maplibre-gl.css',
  'data/meta.json', 'data/sgg.json', 'data/sgg.geojson'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok) c.put(e.request, r.clone());
    return r;
  }));
});
