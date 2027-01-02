// Les règles. Tout se recalcule à partir des séances et des choix : corriger ou supprimer une séance ne casse rien.
import { QUETES, PASSES, FINS } from './histoire.js';
import { recit } from './quetes.js';
export const SPORT = { run: 'Course', climb: 'Escalade', street: 'Street et muscu', hike: 'Randonnée', autre: 'Autre' };
export const STATS = { force: 'Force', endurance: 'Endurance', maitrise: 'Maîtrise', souffle: 'Souffle', agilite: 'Agilité' };
export const VIENT = { force: 'street, traction et poussée', endurance: 'gainage, jambes et randonnée', maitrise: 'figures et escalade', souffle: 'course et randonnée', agilite: 'escalade' };
export const FEEL = ['Facile', 'Bien', 'Exigeant', 'Dur', 'À bout'];
export const FOCUS = { tirer: 'Tirer', pousser: 'Pousser', gainage: 'Gainage', jambes: 'Jambes', figures: 'Figures' };
// Deux façons de noter la difficulté : les niveaux de salle (1 à 8) et les cotations françaises
export const SALLE = ['1', '2', '3', '4', '5', '6', '7', '8'];
export const ECH = { salle: 'Salle, 1 à 8', fr: 'Cotation française' };
export const STYLES = { dalle: 'Dalle', vertical: 'Vertical', devers: 'Dévers', toit: 'Toit', reta: 'Réta', arete: 'Arête', diedre: 'Dièdre', jete: 'Jeté' };
export const COT = ['3', '4', '5a', '5b', '5c', '6a', '6a+', '6b', '6b+', '6c', '6c+', '7a', '7a+', '7b', '7b+', '7c', '7c+', '8a', '8a+', '8b'];

const pad = n => String(n).padStart(2, '0');
// L'essai rapide fait défiler un calendrier à part : DEC = jours d'avance sur le vrai
export const DETTE = 12480;
let DEC = 0; export const decaler = n => { DEC = n; }; export const jourDe = ts => new Date(ts + DEC * 864e5);
export const iso = (d = jourDe(Date.now())) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
export const monday = s => addDays(s, -((day(s).getDay() + 6) % 7));
export const num = (v, p = 1) => (Math.round(v * 10 ** p) / 10 ** p).toLocaleString('fr-FR', { maximumFractionDigits: p });
const need = l => 80 + 40 * (l - 1), cl = (v, a, b) => Math.max(a, Math.min(b, v));

// Mètres de paroi : cotations saisies, sinon nombre de voies, sinon estimation d'après la durée (30 m par heure)
export const hauteur = s => s.h || (s.kind === 'voie' ? 12 : 4);
export const nbVoies = s => s.gr?.length ? s.gr.reduce((a, g) => a + g[2], 0) : s.nb || 0;   // gr : [cotation, style, nombre]
export const cotes = e => e === 'fr' ? COT : SALLE;
export const maxi = s => { const L = cotes(s.ech); let m = -1; for (const g of s.gr || []) m = Math.max(m, L.indexOf(g[0])); return L[m] || ''; };
export const metres = s => s.t !== 'climb' ? 0 : nbVoies(s) ? nbVoies(s) * hauteur(s) : (s.dur || 0) * .5;
export const estime = s => s.t === 'climb' && !nbVoies(s);
export const altitude = s => metres(s) + (s.t === 'run' || s.t === 'hike' ? (s.dplus || 0) / 10 : 0);
export const distance = s => s.t === 'run' || s.t === 'hike' ? s.km || 0 : 0;
export const force = s => s.t === 'street' ? s.dur || 0 : 0;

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
  d.stat = {}; d.pw = 0; const PS = PASSES[p.passe]?.st || {}; for (const k in d.pts) { d.stat[k] = 1 + (PS[k] || 0) + Math.floor(d.pts[k] / 10 + 1e-6); d.pw += d.stat[k]; } d.muscle = Math.min(.35, (d.stat.force - 1) * .02);
  const wn = monday(today), past = [1, 2, 3, 4, 5, 6].map(i => d.weeks[addDays(wn, -7 * i)]), pleines = past.filter(Boolean), M = f => pleines.length ? pleines.reduce((a, w) => a + f(w), 0) / Math.max(3, pleines.length) : 0;
  d.moy = { km: M(w => w.km), m: M(w => w.m), f: M(w => w.f), dp: M(w => w.dp), n: M(w => w.n), long: Math.max(0, ...pleines.map(w => w.long)), asc: M(w => w.asc), min: M(w => w.min) }; d.gain = {}; for (const k in STATS) d.gain[k] = M(w => w.pts[k]) / 10;
  // La dette : une semaine tenue la fait baisser, une semaine ratée ajoute des intérêts, une semaine en pause ne change rien
  const w0 = monday(p.created || today); let det = DETTE, ret = 0, run = 0; d.mouv = 0; for (let w = w0; w <= wn; w = addDays(w, 7)) { const c = d.weeks[w]?.n || 0, g = goalFor(p, w), ps = (p.pause || []).includes(w); let m = 0; if (c >= g) { m = -160; run++; ret = Math.max(0, ret - 2); d.best = Math.max(d.best, run); } else if (w !== wn && !ps && w !== w0) { m = c === 0 ? 340 : 190; ret = Math.min(3, ret + 1); run = 0; } det += m; if (m) d.mouv = m; }
  d.dette = Math.max(0, det - (p.verse || 0)); d.retard = ret; d.streak = run; d.week = wn;
  d.W = d.weeks[wn] || { n: 0, run: 0, street: 0, climb: 0, hike: 0, km: 0, m: 0, f: 0, dp: 0, min: 0, asc: 0, long: 0, j: {}, pts: {} }; d.goal = goalFor(p, wn); d.paused = (p.pause || []).includes(wn);
  // L'histoire : où en est le héros, et ce qu'il lui reste à faire avant la suite
  const r = d.r = recit(p), c = p.cours; d.Q = c && !c.rep ? QUETES[c.q] : null; d.N = d.Q?.e[c.n] || null; d.leg = c?.leg ? avancement(c.leg, jeu, p) : null;
  const pret = !d.leg || d.leg.t >= 1; d.etat = r.fin.assemblee ? 'fin' : !c ? 'taverne' : !pret ? 'route' : c.rep ? 'rallumer' : d.N.boss && !p.boss?.[d.N.boss]?.gagne ? 'boss' : 'lire';
  d.fin = r.fin.assemblee ? Object.keys(FINS).find(k => r.f[k]) : null; const ib = d.N?.boss, B = ib && p.boss?.[ib]; d.boss = d.etat === 'boss' ? { id: ib, ...(B || {}) } : null; d.elan = p.lecture ? 3 : B ? cl(1 + Math.max(0, d.n - B.n) - (B.essais || 0), 0, 3) : 1;
  // L'argent
  let g = 30 + (PASSES[p.passe]?.sous || 0) + d.n * 10 + (p.tales || []).length * 5 + r.sous + (p.bonus || 0) - (p.verse || 0); for (const k in p.boss || {}) g += Math.min(3, p.boss[k].pal || 0) * 20 + (p.boss[k].gagne ? 60 : 0); for (const k in p.primes || {}) g += p.primes[k]; for (const k in p.achats || {}) g -= p.achats[k];
  d.contrats = (p.contrats || []).map(c => { const W = d.weeks[c.w], v = W ? mesure(c.k, W, c.w, today) : mesure(c.k, { j: {} }, c.w, today), passe = c.w < wn; return { ...c, v, ok: v >= c.q - 1e-6 && (c.k !== 'repos' || v >= c.q), passe, prime: p.primes?.[c.id] }; }); for (const c of d.contrats) if (c.mise && (c.prime == null)) g -= c.mise; d.sous = Math.round(g);
  return d;
}

// ---- contrats
const mesure = (k, W, w, today) => { if (k === 'jours') return Object.keys(W.j).length; if (k === 'trois') return ['run', 'climb', 'street'].filter(x => W[x]).length + (W.hike && !W.run ? 1 : 0); if (k === 'repos') { let b = 0, r = 0; for (let i = 0; i < 7; i++) { const x = addDays(w, i); if (x >= today) break; r = W.j[x] ? 0 : r + 1; b = Math.max(b, r); } return b; } return W[k] || 0; };
export const KC = { km: ['km', 'Parcourir', 'en courant ou en marchant'], long: ['km', 'Une seule sortie de', 'd’un trait'], dp: ['m', 'Avaler', 'de dénivelé positif'], m: ['m', 'Gagner', 'd’altitude, paroi et dénivelé confondus'], asc: ['', 'Réussir', 'blocs ou voies'], f: ['min', 'Passer', 'de street ou de muscu'], jours: ['', 'Bouger', 'jours différents'], n: ['', 'Faire', 'séances'], trois: ['', 'Pratiquer', 'sports différents'], repos: ['', 'Prendre', 'jours de repos d’affilée'] };
export const phrase = c => `${KC[c.k][1]} ${num(c.q, 0)}${KC[c.k][0] ? ' ' + KC[c.k][0] : ''} ${KC[c.k][2]}`;
const DON = { km: ['Le courrier en retard', 'Bonne-Nouvelle'], long: ['La lettre urgente', 'Bonne-Nouvelle'], dp: ['Du grain pour le col', 'Lachaise'], m: ['Le linge du trentième', 'La veuve Tolbiac'], asc: ['Réparer la façade', 'La veuve Tolbiac'], f: ['Porter des tonneaux', 'Parmentier'], jours: ['La tournée des étages', 'Parmentier'], n: ['La ronde de la semaine', 'Parmentier'], trois: ['Un peu de tout', 'Les gens du marché'], repos: ['Ordre du docteur', 'Les gens du marché'] };
export function tableau(p, d) {
  const w = d.week, M = d.moy, r = s => { let x = 0; for (const c of w + s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return (x % 1000) / 1000; }, B = { km: Math.max(6, M.km), long: Math.max(4, M.long * .8), dp: Math.max(60, M.dp), m: Math.max(25, M.m), asc: Math.max(6, M.asc), f: Math.max(30, M.f), n: Math.max(2, M.n) };
  const dispo = ['km', 'long', 'dp', 'm', 'asc', 'f', 'n'].sort((a, b) => r(a) - r(b)), N = [['Tranquille', .65, 40, 0], ['Engagé', .95, 85, 0], ['Périlleux', 1.1, 160, 30]], out = [];
  [0, 0, 1, 1, 2, 2].forEach((dif, i) => { let k = dispo[i], q; if (i === 0) { k = r('a') > .5 ? 'repos' : 'jours'; q = k === 'repos' ? 2 : Math.max(2, Math.round(M.n * .6)); } else if (i === 3 && r('b') > .55) { k = 'trois'; q = 3; } else { q = B[k] * N[dif][1]; q = k === 'dp' ? Math.round(q / 10) * 10 : k === 'f' || k === 'm' ? Math.round(q / 5) * 5 : Math.round(q); } q = Math.max(k === 'n' ? 2 : 1, q); if (k === 'n') q = Math.min(q, 6); if (k === 'jours') q = Math.min(q, 5);
    out.push({ id: `${w}:${i}${k}`, w, k, q, dif, e: N[dif][2], mise: N[dif][3], titre: DON[k][0], de: DON[k][1], niv: N[dif][0] }); }); return out;
}

// ---- les efforts demandés par l'histoire
export const SP_LEG = { km: 'run', asc: 'climb', min: 'street', dp: 'hike' };
export const effort = f => !f ? '' : f.k === 'km' ? `${num(f.n)} km${f.traite ? ' d’une traite' : ', en courant ou en marchant'}` : f.k === 'asc' ? `${f.n} blocs ou voies` : f.k === 'min' ? `${f.n} min de street ou de muscu` : f.k === 'dp' ? `${num(f.n, 0)} m de dénivelé, à pied` : f.n > 1 ? `${f.n} séances, au choix` : 'une séance, au choix';
export const seances = f => f.k === 's' ? f.n : 1;
// Une étape se remplit avec son sport, ou avec une séance de n'importe quel autre
function avancement(f, jeu, p) {
  const L = jeu.filter(s => (s.log || s.ts || 0) >= f.at), n = L.length, bon = { km: ['run', 'hike'], asc: ['climb'], min: ['street'], dp: ['hike', 'run'] }[f.k], val = s => f.k === 'km' ? s.km || 0 : f.k === 'asc' ? nbVoies(s) || (s.dur || 0) / 10 : f.k === 'min' ? s.dur || 0 : s.dplus || 0;
  let v = 0, t; if (f.k === 's') { v = n; t = n / f.n; } else { const M = L.filter(s => bon.includes(s.t)).map(val); v = f.traite ? Math.max(0, ...M) : M.reduce((a, b) => a + b, 0); t = v / f.n + L.filter(s => !bon.includes(s.t) && s.dur >= 10).length; }
  if (p.essai && n) t = 1; if (f.saute || p.lecture) t = 1; return { ...f, v, t: cl(t, 0, 1), reste: Math.max(0, f.n - v), seances: n };
}

// Ce qui a changé entre deux états : sert à l'écran de fin de séance
export function news(a, b) {
  const ev = []; if (b.lvl > a.lvl) ev.push({ k: 'lvl', l: b.lvl }); if (a.W.n < a.goal && b.W.n >= b.goal) ev.push({ k: 'goal' });
  const c = b.contrats.filter(x => x.ok && !a.contrats.find(y => y.id === x.id)?.ok && x.prime == null); if (c.length) ev.push({ k: 'contrat', c }); if (b.boss && b.elan > a.elan) ev.push({ k: 'elan', n: b.elan }); return ev;
}

// ---- boutique : troisième valeur = prix en sous ; sans prix, c'est à toi dès le départ
export const ARTICLES = {
  genre: [['homme', 'Un homme'], ['femme', 'Une femme'], ['neutre', 'Neutre']], build: [['elance', 'Élancée'], ['athletique', 'Athlétique'], ['massif', 'Massive']],
  hair: [['court', 'Courts'], ['rase', 'Rasés'], ['meche', 'Mèche'], ['carre', 'Carré'], ['long', 'Longs'], ['queue', 'Queue'], ['chignon', 'Chignon'], ['tresses', 'Tresses'], ['afro', 'Afro'], ['boucles', 'Boucles'], ['voile', 'Voile']], beard: [['', 'Aucune'], ['courte', 'Courte'], ['moustache', 'Moustache'], ['pleine', 'Pleine']],
  top: [['pull', 'Pull'], ['maillot', 'Sans manches'], ['capuche', 'Capuche'], ['tunique', 'Tunique'], ['manteau', 'Manteau'], ['tablier', 'Tablier de forge', 90], ['mariniere', 'Marinière', 110], ['habit', 'Habit de la Deffence', 240], ['plastron', 'Plastron', 420]],
  bottom: [['pantalon', 'Pantalon'], ['short', 'Short'], ['jupe', 'Jupe'], ['collant', 'Collant'], ['bouffant', 'Bouffant', 80], ['jambieres', 'Jambières', 220]], shoes: [['souliers', 'Souliers'], ['bottes', 'Bottes'], ['chaussons', 'Chaussons'], ['sabots', 'Sabots', 60]],
  head: [['', 'Rien'], ['bonnet', 'Bonnet'], ['casquette', 'Casquette'], ['lunettes', 'Lunettes'], ['bandeau', 'Bandeau', 40], ['capuchon', 'Capuchon', 70], ['chapeau', 'Chapeau', 90], ['haut', 'Haut-de-forme', 180], ['plumet', 'Plumet', 240], ['heaume', 'Heaume', 420], ['couronne', 'Couronne', 900]],
  hands: [['', 'Rien'], ['bandes', 'Bandes'], ['gants', 'Gants', 60]], back: [['', 'Rien'], ['sac', 'Sac à dos'], ['corde', 'Corde', 90], ['sacoche', 'Sacoche', 110], ['echelle', 'Échelle', 130], ['marteau', 'Marteau', 150], ['cape', 'Cape', 320]]
};
export const acquis = (p, slot, id) => { const a = ARTICLES[slot]?.find(x => x[0] === id); return !a || !a[2] || (p.achats || {})[`${slot}:${id}`] != null || (p.inv || []).includes(`${slot}:${id}`); };
