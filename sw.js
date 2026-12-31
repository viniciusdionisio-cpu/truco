// Guarda o truco no celular para abrir sem internet.
const NOME = 'truco-v1', ARQ = ['./', 'index.html', 'manifest.webmanifest'];
const FONTE = 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;800&display=swap';
async function letras(c) {
  const r = await fetch(FONTE); if (!r.ok) return;
  const css = await r.clone().text(); await c.put(FONTE, r);
  await Promise.all([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(m => c.add(m[1])));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NOME);
  await c.addAll(ARQ.map(u => new Request(u, { cache: 'reload' })));
  await letras(c).catch(() => {}); // sem as letras o jogo abre do mesmo jeito
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('truco-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), fonte = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (r.method !== 'GET' || (u.origin !== location.origin && !fonte)) return;
  e.respondWith((async () => {
    const c = await caches.open(NOME), chave = r.mode === 'navigate' ? './' : r;
    const g = await c.match(chave, { ignoreVary: true });
    if (fonte) return g || fetch(r);
    // abre na hora com o que está guardado e busca versão nova para a próxima vez
    const rede = fetch(r.mode === 'navigate' ? new Request('./', { cache: 'no-cache' }) : r).then(async x => { if (x.ok) await c.put(chave, x.clone()); return x; });
    if (g) { e.waitUntil(rede.catch(() => {})); return g; }
    return rede;
  })());
});
