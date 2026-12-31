// Guarda o truco no celular para abrir sem internet.
const NOME = 'truco-v2', ARQ = ['./', 'index.html', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('truco-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), fonte = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || (u.origin !== location.origin && !fonte)) return;
  e.respondWith((async () => {
    const c = await caches.open(NOME), chave = r.mode === 'navigate' ? './' : r;
    const guardado = await c.match(chave, { ignoreSearch: !fonte });
    // abre na hora com o que está guardado e busca versão nova para a próxima vez
    const rede = fetch(r.mode === 'navigate' ? new Request('./', { cache: 'no-cache' }) : r).then(async x => { if (x.ok || x.type === 'opaque') await c.put(chave, x.clone()); return x; });
    if (guardado) { e.waitUntil(rede.catch(() => {})); return guardado; }
    return rede;
  })());
});
