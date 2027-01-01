// Lecture, nettoyage et sauvegarde. Une seule écriture à la fois par document.
import { iso, day, monday, COT, FOCUS, SPORT, ARTICLES } from './regles.js';
import { PAL } from './heros3d.js';
import { LIEUX, CHEMINS, POUVOIRS } from './histoire.js';
import { TEST } from './mode.js';
export const clone = o => JSON.parse(JSON.stringify(o));
const N = (v, a = 0, b = 1e5) => { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }, J = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v), TX = (v, n) => String(v ?? '').slice(0, n);
export const LOOK0 = { build: 'athletique', skin: PAL.skin[1], hair: 'epis', hairColor: PAL.hair[1], eye: 'vif', eyeColor: PAL.eyes[3], expr: 'sourire', beard: '', top: 'tee', topColor: PAL.cloth[1], bottom: 'jogger', bottomColor: PAL.cloth[0], shoes: 'runners', shoeColor: PAL.cloth[3], head: '', hands: '', back: '', accent: PAL.cloth[3] };
export const COUL = { skin: 'skin', hairColor: 'hair', eyeColor: 'eyes', topColor: 'cloth', bottomColor: 'cloth', shoeColor: 'cloth', accent: 'cloth' };
export function look(l = {}) { const o = { ...LOOK0 }; for (const k in LOOK0) { const v = l[k]; if (COUL[k] ? /^#[0-9a-f]{6}$/i.test(v) : ARTICLES[k]?.some(a => a[0] === v)) o[k] = v; } return o; }
const asc = a => { const o = {}; for (const c of COT) { const n = N(a?.[c], 0, 200); if (n) o[c] = n; } return o; };
export function seance(id, s) {
  if (!SPORT[s.t] || !J(s.d)) return null;
  return { id, t: s.t, d: s.d, ts: N(s.ts, 0, 1e14), hh: s.hh == null ? null : N(s.hh, 0, 23), dur: N(s.dur, 0, 1440), feel: N(s.feel, 0, 5), km: N(s.km, 0, 500), dplus: N(s.dplus ?? s.dp, 0, 2e4), kind: s.kind === 'voie' ? 'voie' : 'bloc', nb: N(s.nb, 0, 500), h: N(s.h, 0, 500), grade: COT.includes(s.grade) ? s.grade : '', asc: asc(s.asc), focus: (Array.isArray(s.focus) ? s.focus : []).filter(f => FOCUS[f]), ex: (Array.isArray(s.ex) ? s.ex : []).slice(0, 60).map(e => ({ n: TX(e.n, 60), s: N(e.s, 0, 99), r: N(e.r, 0, 9999), c: N(e.c, 0, 999) })), note: TX(s.note, 600), cal: N(s.cal, 0, 2e4), eff: N(s.eff, 0, 2000), hr: N(s.hr, 0, 250), hm: N(s.hm, 0, 260), n: TX(s.n, 80), sid: s.sid ? TX(s.sid, 30) : undefined };
}
// Ancienne sauvegarde -> nouvelle : rien n'est perdu, les couleurs vives deviennent leurs équivalents sourds
const V1 = { cloth: ['#1f1b33', '#f4f1ea', '#8b8fa3', '#ff5636', '#c81d3a', '#ffc21a', '#2f9e5b', '#12b0a2', '#2476e6', '#2b3a8f', '#7a45d6', '#ff7fa8', '#8a5a3c'], hair: ['#1f1a2e', '#3c2318', '#7a4422', '#b5651d', '#e8b04a', '#f6e3a1', '#c9ccd8', '#ffffff', '#d7263d', '#ff7a3d', '#ff6fa3', '#1fb5a8', '#2f6fed', '#5f3fc4'], eyes: ['#4a2f1c', '#8a5a1e', '#2e7d4f', '#2b7fd1', '#5b6472', '#d98a00', '#c2263a', '#17a89b', '#7a45d6'], skin: ['#fbe0cb', '#f6cba6', '#e8b083', '#d3935f', '#b57443', '#8f5630', '#6b3d22', '#4a2a1a'] };
export function migrer(p) {
  const l = { ...(p.look || {}) }; for (const k in COUL) { const i = V1[COUL[k]].indexOf(String(l[k]).toLowerCase()); if (i >= 0) l[k] = PAL[COUL[k]][i]; }
  const L = look(l), inv = new Set(Object.keys(p.owned || {})); for (const k of ['top', 'bottom', 'shoes', 'head', 'hands', 'back']) { const a = ARTICLES[k].find(x => x[0] === L[k]); if (a?.[2]) inv.add(`${k}:${L[k]}`); }
  return { v: 2, name: p.name, created: J(p.created) ? p.created : iso(), goals: p.goals || [], pause: p.pause || [], tales: p.tales || [], look: L, inv: [...inv], ancien: { claims: p.claims || {}, owned: p.owned || {}, beaten: p.beaten || {}, freq: p.freq || {} }, neuf: 1 };
}
export function profil(p) {
  if (!p.v) p = migrer(p); const o = clone(p), A = v => Array.isArray(v) ? v : [], O = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, NO = (v, a, b) => Object.fromEntries(Object.entries(O(v)).map(([k, x]) => [k, N(x, a, b)]));
  return { ...o, name: TX(o.name || 'Héros', 20), created: J(o.created) ? o.created : iso(), look: look(o.look), goals: A(o.goals).filter(g => J(g.w)).map(g => ({ w: g.w, n: N(g.n, 1, 21) })), pause: A(o.pause).filter(J), tales: A(o.tales).filter(J), inv: A(o.inv).map(String), pouv: A(o.pouv).filter(k => POUVOIRS[k]), equip: A(o.equip).filter(k => POUVOIRS[k]).slice(0, 2), achats: NO(o.achats, 0, 1e4), primes: NO(o.primes, 0, 1e4), pas: A(o.pas).filter(x => LIEUX[x.to]), etapes: A(o.etapes).filter(e => LIEUX[e.to] && CHEMINS[e.ty] && e.at), boss: O(o.boss), contrats: A(o.contrats).filter(c => J(c.w)), poids: A(o.poids).filter(x => J(x.d)).map(x => ({ d: x.d, kg: N(x.kg, 20, 300) })), marquesGardees: NO(o.marquesGardees, 0, 1), cycle: N(o.cycle, 0, 99), bonus: N(o.bonus ?? 0, -1e5, 1e5), essai: o.essai ? 1 : 0, jour: N(o.jour, 0, 5000), graine: TX(o.graine, 12) };
}
export const nouveau = (name, l, n, essai) => profil({ v: 2, name, look: l, created: iso(), goals: [{ w: monday(iso()), n }], essai, graine: Math.random().toString(36).slice(2, 8) });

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
