// Lecture, nettoyage et sauvegarde. Une seule écriture à la fois par document.
import { iso, day, monday, COT, SALLE, STYLES, FOCUS, SPORT, ARTICLES } from './regles.js';
import { TONS, PEAUX, CHEVEUX } from './perso.js';
import { PASSES, QUETES, ENDROITS, POUVOIRS, CARNET } from './histoire.js';
import { TEST } from './mode.js';
export const clone = o => JSON.parse(JSON.stringify(o));
const N = (v, a = 0, b = 1e5) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }, J = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v), TX = (v, n) => String(v ?? '').slice(0, n);
// L'apparence : genre, silhouette, vêtements, et des teintes d'encre
export const LOOK0 = { genre: 'neutre', build: 'athletique', skin: 1, hair: 'court', hairT: 0, beard: '', top: 'manteau', topT: 'noir', bottom: 'pantalon', bottomT: 'noir', shoes: 'bottes', shoeT: 'noir', head: '', hands: '', back: '' };
export const TEINTES = { skin: PEAUX, hairT: CHEVEUX, topT: TONS, bottomT: TONS, shoeT: TONS };
export function look(l = {}) { const o = { ...LOOK0 }; for (const k in LOOK0) { const v = l[k]; if (k === 'skin' || k === 'hairT') { if (Number.isInteger(+v) && TEINTES[k][+v]) o[k] = +v; } else if (TEINTES[k] ? TONS[v] : ARTICLES[k]?.some(a => a[0] === v)) o[k] = v; } return o; }
// Les réussites d'une séance d'escalade : [cotation, style, nombre]. Les anciennes séances n'avaient pas de style.
function reussites(s, ech) { const L = ech === 'fr' ? COT : SALLE, G = Array.isArray(s.gr) ? s.gr : Object.entries(s.asc || {}).map(([c, n]) => [c, '', n]), o = {}; for (const [c, st, n] of G) { if (!L.includes(c)) continue; const k = `${c}|${STYLES[st] ? st : ''}`; o[k] = Math.min(200, (o[k] || 0) + N(n, 0, 200)); } return Object.entries(o).filter(x => x[1]).map(([k, n]) => [...k.split('|'), n]).sort((a, b) => L.indexOf(a[0]) - L.indexOf(b[0])); }
export function seance(id, s) {
  if (!SPORT[s.t] || !J(s.d)) return null;
  const ech = s.ech || (s.asc && !s.gr ? 'fr' : 'salle');
  return { id, t: s.t, d: s.d, ts: N(s.ts, 0, 1e14), log: N(s.log, 0, 1e14), hh: s.hh == null ? null : N(s.hh, 0, 23), dur: N(s.dur, 0, 1440), feel: N(s.feel, 0, 5), km: N(s.km, 0, 500), dplus: N(s.dplus ?? s.dp, 0, 2e4), kind: s.kind === 'voie' ? 'voie' : 'bloc', nb: N(s.nb, 0, 500), h: N(s.h, 0, 500), ech: ech === 'fr' ? 'fr' : 'salle', natif: s.natif || s.ech ? 1 : 0, gr: s.t === 'climb' ? reussites(s, ech) : [], focus: (Array.isArray(s.focus) ? s.focus : []).filter(f => FOCUS[f]), ex: (Array.isArray(s.ex) ? s.ex : []).slice(0, 60).map(e => ({ n: TX(e.n, 60), s: N(e.s, 0, 99), r: N(e.r, 0, 9999), c: N(e.c, 0, 999) })), note: TX(s.note, 600), cal: N(s.cal, 0, 2e4), eff: N(s.eff, 0, 2000), hr: N(s.hr, 0, 250), hm: N(s.hm, 0, 260), n: TX(s.n, 80), sid: s.sid ? TX(s.sid, 30) : undefined };
}
// Une partie de la toute première version : les séances et le nom restent, l'aventure recommence
export const ancienne = p => !p.v || p.v < 3;
// Une partie « test 2 » continue : son histoire, ses vêtements et son nom restent, les missions s'ajoutent
function versV4(o) { if (o.v >= 4) return o; const n = Object.keys(o.h || []).length ? new Set((o.h || []).filter(e => e.q && !/^(soir|v-)/.test(e.q)).map(e => e.q)).size : 0; return { ...o, v: 4, base: 8 + n, pal: 8, carnet: ['dette', 'nourrice', 'liquidation', 'deblais', 'coeur'], cours: o.cours?.q === 'soir' ? null : o.cours, bonus: (o.bonus || 0) + 150, inv: [...(o.inv || []), ...Object.keys(o.achats || {}).filter(k => !k.startsWith('pouv:'))], achats: {} }; }
// Une partie « test 3 » : l'univers se débloque maintenant avec les niveaux. niv 0 = à rattraper sans rien afficher
function versV5(o) { if (o.v >= 5) return o; return { ...o, v: 5, libre: o.base > 0 ? 1 : 0, recu: o.base > 0 || o.pal >= 1 ? 1 : 0, niv: 0 }; }
export function profil(p) {
  const o = versV5(versV4(clone(p))), A = v => Array.isArray(v) ? v : [], O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, NO = (v, a, b) => Object.fromEntries(Object.entries(O(v)).map(([k, x]) => [k, N(x, a, b)])), c = O(o.cours), ok = c.rep ? ENDROITS[c.rep] && c.leg : QUETES[c.q]?.e[c.n], l = look(o.look);
  return { v: 5, name: TX(o.name, 20), created: J(o.created) ? o.created : iso(), look: l, genre: l.genre, passe: PASSES[o.passe] ? o.passe : '', goals: A(o.goals).filter(g => J(g.w)).map(g => ({ w: g.w, n: N(g.n, 1, 21) })), pause: A(o.pause).filter(J), tales: A(o.tales).filter(J), inv: A(o.inv).map(String), pouv: A(o.pouv).filter(k => POUVOIRS[k]), equip: A(o.equip).filter(k => POUVOIRS[k]).slice(0, 2), achats: NO(o.achats, 0, 1e4), primes: NO(o.primes, 0, 1e4), poids: A(o.poids).filter(x => J(x.d)).map(x => ({ d: x.d, kg: N(x.kg, 20, 300) })),
    h: A(o.h).filter(e => e.z || QUETES[e.q]?.e[e.n]), cours: ok ? c : null, boss: O(o.boss), eteints: A(o.eteints).filter(e => ENDROITS[e.id]), partie: o.partie || '', verse: N(o.verse, 0, 1e6), fins: A(o.fins), bonus: N(o.bonus ?? 0, -1e5, 1e5), essai: o.essai ? 1 : 0, lecture: o.lecture ? 1 : 0, jour: N(o.jour, 0, 5000), graine: TX(o.graine, 12), vus: O(o.vus), missions: A(o.missions).filter(m => m.cat && m.k && J(m.fin)), base: N(o.base, 0, 99), niv: N(o.niv, 0, 999), recu: o.recu ? 1 : 0, libre: o.libre ? 1 : 0, xpb: N(o.xpb ?? 0, 0, 1e6), carnet: A(o.carnet).filter(k => CARNET[k]), lu: O(o.lu), tour: O(o.tour), gel: J(o.gel) ? o.gel : '' };
}
// Une nouvelle partie. o : nom, apparence et passé choisis. vieux : l'ancien profil, dont on garde les dates et le poids
export const nouveau = (o, essai, vieux) => profil({ v: 5, niv: 1, name: o.name, look: o.look, passe: o.passe, inv: PASSES[o.passe].inv, created: vieux?.created || iso(), poids: vieux?.poids, essai, jour: 0, graine: Math.random().toString(36).slice(2, 8) });
const KEY = TEST ? 'cimes-et-bitume-test' : 'cimes-et-bitume-2', KV1 = TEST ? 'aucune' : 'cimes-et-bitume';
export class Coffre {
  constructor(maj, dire) { this.docs = {}; this.att = {}; this.maj = maj; this.dire = dire; this.col = null; this.local = false; }
  lireLocal() { try { const a = JSON.parse(localStorage.getItem(KEY)); if (a) return a; const b = JSON.parse(localStorage.getItem(KV1)); if (b?.p) { const o = { profil: b.p }; for (const s of b.list || []) { const { id, ...r } = s; o[id] = r; } return o; } } catch { /* vide */ } return null; }
  ecrireLocal() { try { localStorage.setItem(KEY, JSON.stringify(this.docs)); } catch { if (!this.muet) this.dire(TEST ? 'Ce navigateur ne garde pas la partie : joue d’une traite, sans fermer la page.' : 'Impossible d’enregistrer sur cet appareil.'); this.muet = TEST; } }
  surPlace() { this.col = null; this.local = true; this.docs = this.lireLocal() || this.docs; this.maj(true); }
  async ouvrir(lent) {
    if (TEST) return this.surPlace();
    const timer = setTimeout(lent, 10000); let id = null, db = null;
    try { const [u, b] = await Promise.all([window.claude?.use?.('user'), window.claude?.use?.('db')]); db = b; id = await u?.id(); } catch { /* absent */ }
    if (this.local) return; if (!db || !id) { clearTimeout(timer); return this.surPlace(); }
    this.col = db.collection('data/users/' + id);
    this.col.limit(1000).onSnapshot(q => { if (this.local) return; const d = {}; for (const x of q.docs) d[x.id] = x.data(); if (!d.profil && q.metadata.fromCache) return; clearTimeout(timer); for (const k in this.att) if (this.att[k].v === null) delete d[k]; else d[k] = this.att[k].v; const avant = this.pretes; this.docs = d; this.pretes = true; if (!avant && !d.profil) { const l = this.lireLocal(); if (l?.profil) { for (const k in l) this.mettre(k, l[k]).catch(() => {}); } } this.maj(!avant); },
      () => { clearTimeout(timer); if (!this.pretes) { this.surPlace(); this.dire('Sauvegarde en ligne indisponible : tu joues sur cet appareil.'); } else this.dire('Connexion à la sauvegarde perdue. Recharge la page avant de continuer.'); });
  }
  // Écrit (ou supprime si v est null) ; les écritures d'un même document se suivent, seule la dernière compte
  mettre(k, v) {
    v = v === null ? null : clone(v); if (v === null) delete this.docs[k]; else this.docs[k] = v; if (this.local) { this.ecrireLocal(); return Promise.resolve(); } if (!this.col) return Promise.resolve();
    const a = this.att[k]; if (a) { a.v = v; a.sale = 1; return a.p; } const o = this.att[k] = { v, sale: 1 };
    o.p = (async () => { try { while (o.sale) { o.sale = 0; const f = () => o.v === null ? this.col.doc(k).delete() : this.col.doc(k).set(o.v); try { await f(); } catch (e) { if (e?.code !== 'unavailable') throw e; await new Promise(r => setTimeout(r, 900 + Math.random() * 900)); await f(); } } } catch (e) { if (e?.code === 'invalid_argument' && k === 'profil' && Object.keys(this.docs).length < 2) { this.col = null; this.local = true; this.ecrireLocal(); this.dire('Tu joues sur cet appareil : la sauvegarde en ligne ne t’est pas ouverte ici.'); } else { this.dire('Pas encore enregistré : vérifie ta connexion, puis réessaie.'); throw e; } } finally { delete this.att[k]; } })(); return o.p;
  }
}
