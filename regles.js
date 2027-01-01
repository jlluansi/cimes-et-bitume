// Les règles. Tout se recalcule à partir des séances et des choix : corriger ou supprimer une séance ne casse rien.
import { LIEUX, COUCHES, CHEMINS, FINS, RENC, recit, acteDe } from './histoire.js';
export const SPORT = { run: 'Course', climb: 'Escalade', street: 'Street et muscu', hike: 'Randonnée', autre: 'Autre' };
export const STATS = { force: 'Force', endurance: 'Endurance', maitrise: 'Maîtrise', souffle: 'Souffle', agilite: 'Agilité' };
export const VIENT = { force: 'street, traction et poussée', endurance: 'gainage, jambes et randonnée', maitrise: 'figures et escalade', souffle: 'course et randonnée', agilite: 'escalade' };
export const FEEL = ['Facile', 'Bien', 'Exigeant', 'Dur', 'À bout'];
export const FOCUS = { tirer: 'Tirer', pousser: 'Pousser', gainage: 'Gainage', jambes: 'Jambes', figures: 'Figures' };
export const COT = ['3', '4', '5a', '5b', '5c', '6a', '6a+', '6b', '6b+', '6c', '6c+', '7a', '7a+', '7b', '7b+', '7c', '7c+', '8a', '8a+', '8b'];

const pad = n => String(n).padStart(2, '0');
// L'essai rapide fait défiler un calendrier à part : DEC = jours d'avance sur le vrai
let DEC = 0; export const decaler = n => { DEC = n; }; export const jourDe = ts => new Date(ts + DEC * 864e5);
export const iso = (d = jourDe(Date.now())) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
export const monday = s => addDays(s, -((day(s).getDay() + 6) % 7));
export const num = (v, p = 1) => (Math.round(v * 10 ** p) / 10 ** p).toLocaleString('fr-FR', { maximumFractionDigits: p });
const need = l => 80 + 40 * (l - 1), cl = (v, a, b) => Math.max(a, Math.min(b, v));

// Mètres de paroi : cotations saisies, sinon nombre de voies, sinon estimation d'après la durée (30 m par heure)
export const hauteur = s => s.h || (s.kind === 'voie' ? 12 : 4);
export const nbVoies = s => s.asc && Object.keys(s.asc).length ? Object.values(s.asc).reduce((a, b) => a + b, 0) : s.nb || 0;
export const metres = s => s.t !== 'climb' ? 0 : nbVoies(s) ? nbVoies(s) * hauteur(s) : (s.dur || 0) * .5;
export const estime = s => s.t === 'climb' && !nbVoies(s);
export const altitude = s => metres(s) + (s.t === 'run' || s.t === 'hike' ? (s.dplus || 0) / 10 : 0);
export const distance = s => s.t === 'run' || s.t === 'hike' ? s.km || 0 : 0;
export const force = s => s.t === 'street' ? s.dur || 0 : 0;
export const effort = (km, m, f, x = { km: 1, m: 1, f: 1 }) => km * 6 * x.km + m * 1.2 * x.m + f * x.f;

export function gains(s) {
  const u = Math.min(s.dur || 0, 150) / 4.5, g = { force: 0, endurance: 0, maitrise: 0, souffle: 0, agilite: 0 };
  if (s.t === 'run') { g.souffle = u * .8; g.endurance = u * .2; } if (s.t === 'hike') { g.endurance = u * .3; g.souffle = u * .2; }
  if (s.t === 'climb') { g.agilite = u * .68; g.maitrise = u * .16; g.force = u * .16; } if (s.t === 'autre') g.endurance = u * .4;
  if (s.t === 'street') { const f = s.focus?.length ? s.focus : ['tirer', 'gainage']; for (const k of f) g[{ tirer: 'force', pousser: 'force', figures: 'maitrise' }[k] || 'endurance'] += u / f.length; } return g;
}
export const compte = (p, s) => !s.sid || s.d >= monday(p.created);   // l'historique Strava d'avant l'aventure sert aux statistiques, pas au jeu
export const goalFor = (p, w) => { let g = 0; for (const x of p.goals || []) if (x.w <= w) g = x.n; return g || (p.goals?.[0]?.n ?? 3); };

export function derive(p, list, today = iso()) {
  const S = [...list].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.ts || 0) - (b.ts || 0)), jeu = S.filter(s => compte(p, s) && s.t !== 'autre');
  const d = { n: jeu.length, km: 0, m: 0, f: 0, xp: 0, pts: { force: 0, endurance: 0, maitrise: 0, souffle: 0, agilite: 0 }, weeks: {}, best: 0, streak: 0, jours: {} }, per = {};
  for (const s of S) { const w = monday(s.d), W = d.weeks[w] ||= { n: 0, run: 0, street: 0, climb: 0, hike: 0, km: 0, m: 0, f: 0, dp: 0, min: 0, asc: 0, long: 0, j: {}, pts: { force: 0, endurance: 0, maitrise: 0, souffle: 0, agilite: 0 } }; if (s.t === 'autre') continue;
    W.n++; W[s.t]++; W.min += s.dur || 0; W.km += distance(s); W.m += altitude(s); W.f += force(s); W.dp += s.dplus || 0; W.asc += s.t === 'climb' ? nbVoies(s) || Math.round((s.dur || 0) / 8) : 0; W.long = Math.max(W.long, distance(s)); (W.j[s.d] ||= []).push(s.t); const g = gains(s); for (const k in g) W.pts[k] += g[k]; }
  for (const s of jeu) { per[s.d] = (per[s.d] || 0) + 1; d.km += distance(s); d.m += altitude(s); d.f += force(s); if (per[s.d] <= 2) { d.xp += 20 + Math.round(Math.min(s.dur || 0, 150)); const g = gains(s); for (const k in g) d.pts[k] += g[k]; } }
  d.lvl = 1; let x = d.xp; while (x >= need(d.lvl)) x -= need(d.lvl++); d.into = x; d.need = need(d.lvl);
  d.stat = {}; d.pw = 0; for (const k in d.pts) { d.stat[k] = 1 + Math.floor(d.pts[k] / 10 + 1e-6); d.pw += d.stat[k]; } d.muscle = Math.min(.35, (d.stat.force - 1) * .02);
  const wn = monday(today), past = [1, 2, 3, 4, 5, 6].map(i => d.weeks[addDays(wn, -7 * i)]), pleines = past.filter(Boolean), M = f => pleines.length ? pleines.reduce((a, w) => a + f(w), 0) / Math.max(3, pleines.length) : 0;
  d.moy = { km: M(w => w.km), m: M(w => w.m), f: M(w => w.f), dp: M(w => w.dp), n: M(w => w.n), long: Math.max(0, ...pleines.map(w => w.long)), asc: M(w => w.asc), min: M(w => w.min) }; d.gain = {}; for (const k in STATS) d.gain[k] = M(w => w.pts[k]) / 10;
  // Torpeur
  const w0 = monday(p.created || today); let mist = 1, run = 0; for (let w = w0; w <= wn; w = addDays(w, 7)) { const c = d.weeks[w]?.n || 0, g = goalFor(p, w), ps = (p.pause || []).includes(w); if (c >= g) { mist -= 2; run++; d.best = Math.max(d.best, run); } else if (w !== wn && !ps && w !== w0) { mist += c === 0 ? 2 : c * 2 < g ? 1 : 0; run = 0; } mist = cl(mist, 0, 6); }
  if ((p.pouv || []).includes('braise')) mist = Math.max(0, mist - (p.tales || []).filter(t => monday(t) === wn).length); d.mist = mist; d.streak = run; d.week = wn;
  d.W = d.weeks[wn] || { n: 0, run: 0, street: 0, climb: 0, hike: 0, km: 0, m: 0, f: 0, dp: 0, min: 0, asc: 0, long: 0, j: {}, pts: {} }; d.goal = goalFor(p, wn); d.paused = (p.pause || []).includes(wn);
  // Histoire et étape en cours
  d.r = recit(p); const L = p.etapes || [], e = L[L.length - 1]; d.pos = e ? e.to : 'porte'; d.couche = LIEUX[d.pos].c; d.acte = acteDe(d.couche); d.arrive = true; d.etape = null;
  if (e && !e.fini) { const X = CHEMINS[e.ty].x, a = e.at, v = effort(Math.max(0, d.km - a.km), Math.max(0, d.m - a.m), Math.max(0, d.f - a.f), X) + (e.b || 0), t = cl(v / e.need, 0, 1); d.etape = { ...e, v, t, reste: Math.max(0, e.need - v), X, dkm: Math.max(0, d.km - a.km), dm: Math.max(0, d.m - a.m) }; d.arrive = t >= 1; }
  d.scene = d.arrive && !(p.pas || []).some(x => x.to === d.pos) ? d.pos : null; const B = p.boss?.[d.pos], lb = LIEUX[d.pos]; d.boss = d.arrive && lb.boss && !B?.gagne ? { id: d.pos, ...(B || {}) } : null; if (d.boss) d.scene = null;
  if (B) { d.elan = cl(1 + Math.max(0, d.n - B.n) - (B.essais || 0), 0, 3); } else d.elan = 1;
  d.fin = d.pos === 'askar' && B?.gagne ? FINS.find(f => f.si(d.r)) : null; d.carrefour = d.arrive && !d.scene && !d.boss && !d.fin;
  // Rencontres : en chemin (à une part du trajet), ou juste avant le carrefour
  const fait = k => (p.pas || []).some(x => x.to === k), Q = d.carrefour ? RENC[d.couche + 1] : RENC[d.couche]; d.renc = null;
  if (Q && !fait(Q[0]) && (d.carrefour ? Q[1] === 0 : e && !e.fini && Q[1] > 0 && d.etape.t >= Q[1])) { d.renc = d.scene = Q[0]; d.boss = null; d.carrefour = false; if (Q[1] > 0) d.arrive = false; }
  // Éclats
  let g = 60 + d.n * 10 + (p.tales || []).length * 5 + d.r.e + L.filter(x => x.fini).length * 30 + (p.bonus || 0); for (const k in p.boss || {}) g += (p.boss[k].pal || 0) * 40 + (p.boss[k].gagne ? 120 : 0); for (const k in p.primes || {}) g += p.primes[k]; for (const k in p.achats || {}) g -= p.achats[k];
  d.contrats = (p.contrats || []).map(c => { const W = d.weeks[c.w], v = W ? mesure(c.k, W, c.w, today) : mesure(c.k, { j: {} }, c.w, today), passe = c.w < wn; return { ...c, v, ok: v >= c.q - 1e-6 && (c.k !== 'repos' || v >= c.q), passe, prime: p.primes?.[c.id] }; }); for (const c of d.contrats) if (c.mise && (c.prime == null)) g -= c.mise; d.eclats = Math.round(g);
  return d;
}

// ---- contrats
const mesure = (k, W, w, today) => { if (k === 'jours') return Object.keys(W.j).length; if (k === 'trois') return ['run', 'climb', 'street'].filter(x => W[x]).length + (W.hike && !W.run ? 1 : 0); if (k === 'repos') { let b = 0, r = 0; for (let i = 0; i < 7; i++) { const x = addDays(w, i); if (x >= today) break; r = W.j[x] ? 0 : r + 1; b = Math.max(b, r); } return b; } return W[k] || 0; };
export const KC = { km: ['km', 'Parcourir', 'en courant ou en marchant'], long: ['km', 'Une seule sortie de', 'd’un trait'], dp: ['m', 'Avaler', 'de dénivelé positif'], m: ['m', 'Gagner', 'd’altitude, paroi et dénivelé confondus'], asc: ['', 'Réussir', 'blocs ou voies'], f: ['min', 'Passer', 'de street ou de muscu'], jours: ['', 'Bouger', 'jours différents'], n: ['', 'Faire', 'séances'], trois: ['', 'Pratiquer', 'sports différents'], repos: ['', 'Prendre', 'jours de repos d’affilée'] };
export const phrase = c => `${KC[c.k][1]} ${num(c.q, 0)}${KC[c.k][0] ? ' ' + KC[c.k][0] : ''} ${KC[c.k][2]}`;
const DON = { km: ['Le courrier des toits', 'Semelles'], long: ['La lettre urgente', 'Semelles'], dp: ['Le col fermé', 'Ava'], m: ['Plus haut que la brume', 'Craies'], asc: ['Ouvrir la voie', 'Craies'], f: ['Le mur à relever', 'Poings'], jours: ['La tournée des guetteurs', 'Sol'], n: ['La ronde', 'Sol'], trois: ['Les trois serments', 'Sol'], repos: ['La part du quatrième dieu', 'Anonyme'] };
export function tableau(p, d) {
  const w = d.week, M = d.moy, r = s => { let x = 0; for (const c of w + s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return (x % 1000) / 1000; }, B = { km: Math.max(6, M.km), long: Math.max(4, M.long * .8), dp: Math.max(60, M.dp), m: Math.max(25, M.m), asc: Math.max(6, M.asc), f: Math.max(30, M.f), n: Math.max(2, M.n) };
  const dispo = ['km', 'long', 'dp', 'm', 'asc', 'f', 'n'].sort((a, b) => r(a) - r(b)), N = [['Tranquille', .65, 40, 0], ['Engagé', .95, 85, 0], ['Périlleux', 1.1, 160, 30]], out = [];
  [0, 0, 1, 1, 2, 2].forEach((dif, i) => { let k = dispo[i], q; if (i === 0) { k = r('a') > .5 ? 'repos' : 'jours'; q = k === 'repos' ? 2 : Math.max(2, Math.round(M.n * .6)); } else if (i === 3 && r('b') > .55) { k = 'trois'; q = 3; } else { q = B[k] * N[dif][1]; q = k === 'dp' ? Math.round(q / 10) * 10 : k === 'f' || k === 'm' ? Math.round(q / 5) * 5 : Math.round(q); } q = Math.max(k === 'n' ? 2 : 1, q); if (k === 'n') q = Math.min(q, 6); if (k === 'jours') q = Math.min(q, 5);
    out.push({ id: `${w}:${i}${k}`, w, k, q, dif, e: N[dif][2], mise: N[dif][3], titre: DON[k][0], de: DON[k][1], niv: N[dif][0] }); }); return out;
}

// ---- carrefours
const hash = s => { let x = 7; for (const c of s) x = (x * 33 + c.charCodeAt(0)) >>> 0; return x; };
export function sorties(p, d) {
  const c = d.couche + 1, L = COUCHES[c] || [], n = (p.etapes || []).length, g = `${p.created}${p.graine || ''}${p.cycle || 0}${n}`, vif = p.essai ? .42 : 1; if (!L.length) return [];
  const T = Object.keys(CHEMINS).sort((a, b) => hash(g + a) - hash(g + b)), D = [...L].sort((a, b) => hash(g + b) - hash(g + a)), caps = L.length === 1 ? [0] : L.length === 2 ? [-.8, .8] : [-1, 0, 1], base = effort(Math.max(7, d.moy.km), Math.max(20, d.moy.m), Math.max(20, d.moy.f));
  const pleins = caps.map((cap, i) => ({ to: D[i], ty: L.length === 1 ? 'crete' : T[i], cap })); if (L.length === 1) pleins.push({ to: D[0], ty: 'sentier', cap: .8 });
  return pleins.map(o => { const X = CHEMINS[o.ty].x, tot = effort(d.moy.km, d.moy.m, d.moy.f, X), nd = Math.round(cl(Math.max(tot, base * .62) * [.72, .88, 1][acteDe(c)] * vif, 55 * vif, 520 * vif)); return { ...o, need: nd, i: LIEUX[o.to].i, n: LIEUX[o.to].n }; });
}
// Ce qu'il faudrait faire, en clair, si l'on ne pratiquait qu'un sport
export const enClair = (reste, X) => ({ km: reste / (6 * X.km), m: reste / (1.2 * X.m), f: reste / X.f });
// Forme du terrain : réelle pour le chemin parcouru, supposée pour la suite
export function relief(p, d) { const S = { vallee: [14, 8], crete: [4, 75], ravin: [6, 28], sentier: [8, 34] }; return (p.etapes || []).map(e => { const b = S[e.ty]; if (e.fini) { const k = e.fini.km || 0, m = e.fini.m || 0; return { cap: e.cap, km: cl(k * .7 + b[0] * .3, 2, 24), m: cl(m * .55 + b[1] * .45, 2, 230), t: 1 }; } return { cap: e.cap, km: b[0], m: b[1], t: d.etape?.t ?? 1 }; }); }

// Ce qui a changé entre deux états : sert à l'écran de fin de séance
export function news(a, b) {
  const ev = []; if (a.etape && b.etape && a.etape.t < 1 && b.etape.t >= 1) { if (!b.renc) ev.push({ k: 'arrive' }); } if (b.renc && b.renc !== a.renc) ev.push({ k: 'renc', q: b.renc }); if (b.lvl > a.lvl) ev.push({ k: 'lvl', l: b.lvl }); if (a.W.n < a.goal && b.W.n >= b.goal) ev.push({ k: 'goal', from: a.mist, to: b.mist });
  const c = b.contrats.filter(x => x.ok && !a.contrats.find(y => y.id === x.id)?.ok && x.prime == null); if (c.length) ev.push({ k: 'contrat', c }); if (b.boss && b.elan > a.elan) ev.push({ k: 'elan', n: b.elan }); return ev;
}

// ---- boutique : e = prix ; don = seulement dans l'histoire
export const ARTICLES = {
  build: [['elance', 'Élancé'], ['athletique', 'Athlétique'], ['massif', 'Massif'], ['courbes', 'Galbé']],
  hair: [['epis', 'Épis'], ['court', 'Court'], ['meche', 'Mèche'], ['carre', 'Carré'], ['longs', 'Longs'], ['queue', 'Queue haute'], ['tresses', 'Tresses'], ['afro', 'Afro'], ['chignon', 'Chignon'], ['boucles', 'Boucles'], ['rase', 'Rasé'], ['voile', 'Voile']],
  eye: [['vif', 'Vifs'], ['percant', 'Perçants'], ['doux', 'Doux'], ['calme', 'Calmes']], expr: [['sourire', 'Serein'], ['determine', 'Déterminé'], ['malice', 'Malicieux'], ['rire', 'Radieux']], beard: [['', 'Aucune'], ['courte', 'Courte'], ['bouc', 'Bouc'], ['moustache', 'Moustache'], ['pleine', 'Pleine']],
  top: [['tee', 'T-shirt'], ['debardeur', 'Débardeur'], ['sweat', 'Sweat'], ['veste', 'Coupe-vent', 90], ['tunique', 'Tunique de Vire', 150], ['manteau', 'Long manteau', 320], ['plastron', 'Plastron des Poings', 460]],
  bottom: [['jogger', 'Jogging'], ['short', 'Short'], ['legging', 'Legging'], ['baggy', 'Baggy', 80], ['jambieres', 'Jambières', 260]], shoes: [['runners', 'Runners'], ['montantes', 'Montantes'], ['chaussons', 'Chaussons'], ['bandes', 'Bandes de Sol', 110]],
  head: [['', 'Rien'], ['lunettes', 'Lunettes'], ['bandeau', 'Bandeau', 50], ['casquette', 'Casquette', 60], ['casque', 'Casque audio', 120], ['couronne', 'Couronne', 900], ['masqueO', 'Masque d’Oryn', 'don'], ['masqueY', 'Masque d’Ysel', 'don'], ['masqueB', 'Masque de Brakka', 'don']],
  hands: [['', 'Rien'], ['bandes', 'Bandes'], ['mitaines', 'Mitaines', 70], ['bracelets', 'Bracelets', 220]], back: [['', 'Rien'], ['sac', 'Sac'], ['corde', 'Corde d’Ava', 140], ['echarpe', 'Écharpe', 160], ['baton', 'Lance', 260], ['cape', 'Cape', 380], ['ailes', 'Ailes', 1400]]
};
export const acquis = (p, d, slot, id) => { const a = ARTICLES[slot]?.find(x => x[0] === id); return !a || !a[2] || (p.achats || {})[`${slot}:${id}`] != null || (p.inv || []).includes(`${slot}:${id}`) || d.r.o.includes(`${slot}:${id}`); };
