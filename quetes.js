// Le moteur des quêtes. La partie ne garde qu'une liste de passages (p.h) : tout le reste s'en déduit.
import { QUETES, PASSES, ENDROITS, ZONES } from './histoire.js';
const voyelle = n => /^[aeiouâàäéèêëîïôöùûüh]/i.test(n), G = { homme: 0, femme: 1, neutre: 2 };
// Remplace le nom et les accords dans un texte
export function dire(t, p) {
  const g = G[p.genre] ?? 2, c = a => a[g], n = p.name || 'Anselme';
  return String(t).replace(/\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}/g, (_, ...a) => c(a)).replace(/\{nom\}/g, n).replace(/\{de\}/g, voyelle(n) ? 'd’' + n : 'de ' + n).replace(/\{il\}/g, c(['il', 'elle', 'iel'])).replace(/\{Il\}/g, c(['Il', 'Elle', 'Iel'])).replace(/\{lui\}/g, c(['lui', 'elle', 'iel'])).replace(/\{e\}/g, c(['', 'e', '·e'])).replace(/\bque (Il|il|elle|iel)\b/g, 'qu’$1');
}
const poser = (r, fx) => { if (!fx) return; for (const k of [].concat(fx.f || [])) r.f[k] = 1; r.sous += fx.sous || 0; if (fx.carnet && !r.carnet.includes(fx.carnet)) r.carnet.push(fx.carnet); if (fx.mor && !r.mor.includes(fx.mor)) r.mor.push(fx.mor); if (fx.zone) { r.zone = fx.zone; r.vu[fx.zone] = 1; } };
export const choix = (N, r) => typeof N.q === 'function' ? N.q(r) : N.q || null;
export function recit(p) {
  const E = p.eteints || [], noirs = E.filter(e => !e.ral).length, r = { passe: p.passe, genre: p.genre, olympe: !p.partie, noirs, f: {}, fin: {}, carnet: [], mor: [], sous: 0, zone: 'ventre', vu: { ventre: 1 }, journal: [] };
  for (const e of p.h || []) { if (e.z) { r.zone = e.z; continue; } const Q = QUETES[e.q], N = Q?.e[e.n]; if (!N) continue; poser(r, N.fx); const q = e.c != null && choix(N, r)?.[e.c]; if (q) { poser(r, q.fx); r.journal.push({ q: e.q, n: Q.n, t: q.t, d: e.d }); } if (N.fin) { r.fin[e.q] = e.d; if (!Q.auto) r.journal.push({ q: e.q, n: Q.n, fin: 1, d: e.d }); } } return r;
}
export const premier = q => Object.keys(QUETES[q].e)[0];
export function commencer(p, q, t = Date.now()) { const Q = QUETES[q]; p.cours = { q, n: premier(q), leg: Q.dep ? { ...Q.dep, at: t } : null }; }
// Le joueur quitte l'étape en cours, avec ou sans choix. Renvoie « suite », « route » ou « fin »
export function passer(p, c, d, t = Date.now()) {
  const { q, n } = p.cours, Q = QUETES[q], N = Q.e[n], r = recit(p), o = c != null ? choix(N, r)?.[c] : null; p.h.push({ q, n, ...(o ? { c } : {}), d }); const s = recit(p);
  if (N.fin) { p.cours = null; if (s.mor.length >= 3 && !s.fin.ancetre && q !== 'ancetre') commencer(p, 'ancetre', t); return 'fin'; }
  const va = o?.va ?? N.va, f = o ? o.f : N.f; p.cours = { q, n: typeof va === 'function' ? va(s) : va, leg: f ? { ...f, at: t } : null }; return f ? 'route' : 'suite';
}
export const ouverte = (z, r) => z === 'ventre' ? '' : z === 'deffence' ? r.mor.length >= 4 && r.f.laissez ? '' : r.mor.length >= 4 ? 'Il te manque un laissez-passer. Une affiche de la Compagnie cherche un porteur.' : 'Il te faut d’abord les quatre premiers morceaux du Cœur.' : r.f.ventre_fini ? '' : 'Pour sortir du Ventre, il faut passer Rambuteau.';
// Les affiches clouées dans la taverne où l'on se trouve
export function affiches(p, r) {
  const L = []; for (const [id, Q] of Object.entries(QUETES)) { if (Q.auto || r.fin[id]) continue; const ici = Q.z === r.zone || (Q.z === 'partout' && r.f.ventre_fini), vitrine = !ici && Q.aussi === r.zone; if (!ici && !vitrine) continue; const bl = Q.bloc?.(r) || (vitrine ? ouverte(Q.z, r) || `L’affiche vient d’ailleurs. Il faut aller là-bas : ${ZONES[Q.z]?.n || ''}.` : ''); L.push({ id, Q, bl, loin: vitrine && !Q.bloc && !ouverte(Q.z, r) ? Q.z : null }); } return L.sort((a, b) => !!a.bl - !!b.bl || (a.Q.grand || 0) - (b.Q.grand || 0));
}
// L'affiche spéciale du moment : une seule histoire à la fois, et seulement quand le joueur a réussi assez de missions
const DES = { chevre: 3, mur: 5, poele: 8 };
export function speciales(p, r, M) { if (!p.passe) return []; const L = affiches(p, r).filter(x => !x.bl && M >= (DES[x.id] || 0)); return L.slice(0, 2); }
// Combien de missions encore avant la prochaine affiche spéciale (0 : aucune n'attend)
export const attente = (p, r, M) => { if (!p.passe) return 0; const L = affiches(p, r).filter(x => !x.bl && M < (DES[x.id] || 0)).map(x => DES[x.id] - M); return L.length ? Math.min(...L) : 0; };
// L'endroit qui va s'éteindre : d'abord dans la zone où l'on est
export const prochain = (p, r) => { const K = Object.keys(ENDROITS).filter(k => !(p.eteints || []).some(e => e.id === k)); return K.find(k => ENDROITS[k].z === r.zone) || K[0] || null; };
// Pour les essais : joue l'histoire toute seule jusqu'à un chapitre, en prenant toujours le premier choix possible
const ORDRE = ['chevre', 'poele', 'v-olympiades', 'lampe', 'v-cercle', 'feu', 'v-deblais', 'ble', 'caisse', 'v-deffence', 'assemblee'];
export const CHAPITRES = { sortie: ['La sortie du Ventre', (p, r) => r.f.ventre_fini && !p.cours], ancetre: ['Ce qu’Olympe a trouvé', p => p.cours?.q === 'ancetre'], caisse: ['La caisse', p => p.cours?.q === 'caisse'], deffence: ['La Deffence', (p, r) => r.zone === 'deffence' && !p.cours], dernier: ['Le dernier choix', p => p.cours?.q === 'assemblee' && p.cours.n === 'g'] };
export function jusqua(p, cle, d) {
  for (let i = 0; i < 400; i++) { const r = recit(p); if (CHAPITRES[cle][1](p, r)) { if (p.cours) p.cours.leg = null; return true; } if (p.cours?.rep) p.cours = null; if (!p.cours) { const q = ORDRE.find(k => !r.fin[k]); if (!q) return false; commencer(p, q); continue; } const N = QUETES[p.cours.q].e[p.cours.n]; if (N.boss) p.boss[N.boss] = { n: 0, req: [], pal: 3, essais: 1, vu: {}, ...(p.boss[N.boss] || {}), gagne: d }; passer(p, choix(N, r) ? 0 : null, d); } return false;
}
