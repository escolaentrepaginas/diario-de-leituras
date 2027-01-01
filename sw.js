/* Guarda a app no aparelho para abrir sem internet. Os livros não passam por aqui. */
const PREFIXO = 'diario-leituras-app-', CACHE = PREFIXO + 'v1';
const FICHEIROS = ['./', 'manifest.webmanifest', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
  'letras/kaushan-script-latin-400-normal.woff2', 'letras/lora-latin-400-italic.woff2',
  'letras/montserrat-latin-400-normal.woff2', 'letras/montserrat-latin-600-normal.woff2', 'letras/montserrat-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHEIROS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(l => Promise.all(l.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { // com internet, a versão mais recente; sem internet, a guardada
    e.respondWith(fetch(r).then(x => {
      if (x.ok) { const c = x.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put('./', c))); }
      return x;
    }).catch(() => caches.open(CACHE).then(k => k.match('./'))));
  } else e.respondWith(caches.open(CACHE).then(k => k.match(r)).then(x => x || fetch(r)));
});
