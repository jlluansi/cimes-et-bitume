// Garde l'application sur le téléphone : elle s'ouvre même sans réseau. Fichier fabriqué à chaque version.
const V = 'cimes-ef27609a1f', F = ['appli.js', 'archivo.woff2', 'boss3d.js', 'combat.js', 'donnees.js', 'essai.js', 'heros3d.js', 'histoire.js', 'ic/autre.png', 'ic/boutique.png', 'ic/braise.png', 'ic/camp.png', 'ic/carnet.png', 'ic/climb.png', 'ic/coeur.png', 'ic/eclat.png', 'ic/esquive.png', 'ic/garde.png', 'ic/gourde.png', 'ic/heros.png', 'ic/hike.png', 'ic/lanterne.png', 'ic/lieu.png', 'ic/lire.png', 'ic/monde.png', 'ic/poing.png', 'ic/prise.png', 'ic/run.png', 'ic/souffle.png', 'ic/stats.png', 'ic/street.png', 'ic/temps.png', 'ic/torpeur.png', 'ic/verrou.png', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-64.png', 'icones/icone-pleine-192.png', 'icones/icone-pleine-512.png', 'index.html', 'jeu.js', 'manifest.webmanifest', 'mode.js', 'monde3d.js', 'moteur.js', 'regles.js', 'scene3d.js', 'sculpt.js', 'stats.js', 'strava.js', 'style.css', 'three.core.min.js', 'three.module.min.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('cimes-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const cle = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(V).then(c => c.match(cle, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
