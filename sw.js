// 새것을 먼저 받고, 인터넷이 안 되거나 3초가 지나도 답이 없으면 저장해 둔 화면을 보여 준다. 지도 배경과 일정 맞추기는 건드리지 않는다.
const C = 'note-1', LIB = ['cdn.jsdelivr.net', 'cdnjs.cloudflare.com'], HOME = new URL('./', location).href;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add(HOME)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), own = u.origin === location.origin, page = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || !(own || LIB.includes(u.hostname))) return;
  const key = page ? HOME : e.request;
  const get = async () => {
    const r = await fetch(own ? new Request(e.request.url, { cache: 'no-cache' }) : e.request);
    if (r.ok || r.type === 'opaque') { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k))); }
    return r;
  };
  e.respondWith((async () => {
    const old = await caches.match(key);
    if (!own) return old || get();
    const net = get();
    if (!old) return net;
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.catch(() => old), new Promise(z => setTimeout(z, 3000, old))]);
  })());
});
