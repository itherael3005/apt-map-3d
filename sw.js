// 오프라인 서비스 워커: 한 번 열면 화면·라이브러리·자료를 기기에 저장하고, 이후 인터넷 없이도 돈다.
// 규제 값 파일(data/rules.json)만 네트워크 우선: 규제가 바뀌어 파일을 고쳐 올리면 다음에 앱을 열 때 바로 반영된다(오프라인이면 저장해 둔 것).
// 나머지(index.html·budget.json 포함)는 저장본 우선이라 바뀐 것을 내보낼 때는 아래 V를 올린다.
const V = 'apt3d-v17';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'lib/maplibre-gl.js', 'lib/maplibre-gl.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'data/meta.json', 'data/sgg.json', 'data/sgg.geojson', 'data/rules.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const u = new URL(e.request.url);
  if (u.pathname.endsWith('/data/rules.json')) {   // 네트워크 우선(브라우저 HTTP 캐시도 건너뜀), 실패하면 저장본
    e.respondWith(caches.open(V).then(async c => {
      try {
        const r = await fetch(new Request(e.request.url, { cache: 'no-cache' }));
        if (r.ok) { c.put('data/rules.json', r.clone()); return r; }
      } catch (err) { /* 오프라인 */ }
      const hit = await c.match('data/rules.json', { ignoreSearch: true });
      return hit || fetch(e.request);
    }));
    return;
  }
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok) c.put(e.request, r.clone());
    return r;
  }));
});
