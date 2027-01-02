// Garde l'application sur le téléphone : elle s'ouvre même sans réseau. Fichier fabriqué à chaque version.
const V = 'cimes-cf9930fa52', F = ['appli.js', 'combat.js', 'dessins.js', 'donnees.js', 'essai.js', 'hanken.woff2', 'histoire.js', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-64.png', 'icones/icone-pleine-192.png', 'icones/icone-pleine-512.png', 'img/affiches.webp', 'img/assemblee.webp', 'img/carte.webp', 'img/cercle.webp', 'img/cime.webp', 'img/coeur.webp', 'img/deblais.webp', 'img/deffence.webp', 'img/dette.webp', 'img/loin.webp', 'img/nourrice.webp', 'img/pres.webp', 'img/taverne.webp', 'img/tours.webp', 'img/ventre.webp', 'index.html', 'jeu.js', 'manifest.webmanifest', 'missions.js', 'mode.js', 'perso.js', 'quetes.js', 'regles.js', 'stats.js', 'style.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('cimes-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(V).then(c => c.match(cle, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
