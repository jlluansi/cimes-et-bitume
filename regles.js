// Les règles. Tout se recalcule à partir des séances et des choix : corriger ou supprimer une séance ne casse rien.
import { QUETES, PASSES, FINS } from './histoire.js';
import { recit } from './quetes.js';
import { suivre } from './missions.js';
export const SPORT = { run: 'Course', climb: 'Escalade', street: 'Renforcement', hike: 'Randonnée', autre: 'Autre' };
export const STATS = { force: 'Force', endurance: 'Endurance', maitrise: 'Maîtrise', souffle: 'Souffle', agilite: 'Agilité' };
export const VIENT = { force: 'renforcement, traction et poussée', endurance: 'gainage, jambes et randonnée', maitrise: 'figures et escalade', souffle: 'course et randonnée', agilite: 'escalade' };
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
  d.xp += p.xpb || 0; d.lvl = 1; let x = d.xp; while (x >= need(d.lvl)) x -= need(d.lvl++); d.into = x; d.need = need(d.lvl);
  d.stat = {}; d.pw = 0; const PS = PASSES[p.passe]?.st || {}; for (const k in d.pts) { d.stat[k] = 1 + (PS[k] || 0) + Math.floor(d.pts[k] / 10 + 1e-6); d.pw += d.stat[k]; } d.muscle = Math.min(.35, (d.stat.force - 1) * .02);
  const wn = monday(today), past = [1, 2, 3, 4, 5, 6].map(i => d.weeks[addDays(wn, -7 * i)]), pleines = past.filter(Boolean), M = f => pleines.length ? pleines.reduce((a, w) => a + f(w), 0) / Math.max(3, pleines.length) : 0;
  d.moy = { km: M(w => w.km), m: M(w => w.m), f: M(w => w.f), dp: M(w => w.dp), n: M(w => w.n), long: Math.max(0, ...pleines.map(w => w.long)), asc: M(w => w.asc), min: M(w => w.min) }; d.gain = {}; for (const k in STATS) d.gain[k] = M(w => w.pts[k]) / 10;
  // La dette ne monte que si une mission est ratée, et ne baisse que si le joueur rembourse
  const MI = p.missions || []; d.malus = MI.reduce((a, m) => a + (m.etat === 'rate' ? m.mal : 0), 0); d.dette = Math.max(0, DETTE + d.malus - (p.verse || 0)); d.retenue = d.dette > DETTE ? .1 : 0; d.week = wn;
  d.W = d.weeks[wn] || { n: 0, run: 0, street: 0, climb: 0, hike: 0, km: 0, m: 0, f: 0, dp: 0, min: 0, asc: 0, long: 0, j: {}, pts: {} }; d.paused = !!p.gel; d.M = (p.base || 0) + MI.filter(m => m.etat === 'gagne').length; d.mult = bonus(p.look); d.mis = MI.filter(m => !m.etat).map(m => suivre(m, jeu, today, p));
  // L'histoire : où en est le héros, et ce qu'il lui reste à faire avant la suite
  const r = d.r = recit(p), c = p.cours; r.niv = p.libre ? 99 : d.lvl; d.Q = c && !c.rep ? QUETES[c.q] : null; d.N = d.Q?.e[c.n] || null; d.leg = c?.leg ? avancement(c.leg, jeu, p) : null;
  const pret = !d.leg || d.leg.t >= 1; d.etat = r.fin.assemblee ? 'fin' : !c ? 'taverne' : !pret ? 'route' : c.rep ? 'rallumer' : d.N.boss && !p.boss?.[d.N.boss]?.gagne ? 'boss' : 'lire';
  d.fin = r.fin.assemblee ? Object.keys(FINS).find(k => r.f[k]) : null; const ib = d.N?.boss, B = ib && p.boss?.[ib]; d.boss = d.etat === 'boss' ? { id: ib, ...(B || {}) } : null; d.elan = p.lecture ? 3 : B ? cl(1 + Math.max(0, d.n - B.n) - (B.essais || 0), 0, 3) : 1;
  // L'argent
  let g = (PASSES[p.passe]?.sous || 0) + r.sous + (p.bonus || 0) - (p.verse || 0) + MI.reduce((a, m) => a + (m.etat === 'gagne' ? m.gain : 0), 0); for (const k in p.boss || {}) g += Math.min(3, p.boss[k].pal || 0) * 20 + (p.boss[k].gagne ? 60 : 0); for (const k in p.achats || {}) g -= p.achats[k]; d.sous = Math.round(g); d.liste = jeu; d.auj = today;
  return d;
}

// ---- les efforts demandés par l'histoire
export const SP_LEG = { km: 'run', asc: 'climb', min: 'street', dp: 'hike' };
export const effort = f => !f ? '' : f.k === 'km' ? `${num(f.n)} km${f.traite ? ' d’une traite' : ', en courant ou en marchant'}` : f.k === 'asc' ? `${f.n} blocs ou voies` : f.k === 'min' ? `${f.n} min de renforcement` : f.k === 'dp' ? `${num(f.n, 0)} m de dénivelé, à pied` : f.n > 1 ? `${f.n} séances, au choix` : 'une séance, au choix';
export const seances = f => f.k === 's' ? f.n : 1;
// Une étape se remplit avec son sport, ou avec une séance de n'importe quel autre
function avancement(f, jeu, p) {
  const L = jeu.filter(s => (s.log || s.ts || 0) >= f.at), n = L.length, bon = { km: ['run', 'hike'], asc: ['climb'], min: ['street'], dp: ['hike', 'run'] }[f.k], val = s => f.k === 'km' ? s.km || 0 : f.k === 'asc' ? nbVoies(s) || (s.dur || 0) / 10 : f.k === 'min' ? s.dur || 0 : s.dplus || 0;
  let v = 0, t; if (f.k === 's') { v = n; t = n / f.n; } else { const M = L.filter(s => bon.includes(s.t)).map(val); v = f.traite ? Math.max(0, ...M) : M.reduce((a, b) => a + b, 0); t = v / f.n + L.filter(s => !bon.includes(s.t) && s.dur >= 10).length; }
  if (p.essai && n) t = 1; if (f.saute || p.lecture) t = 1; return { ...f, v, t: cl(t, 0, 1), reste: Math.max(0, f.n - v), seances: n };
}

// Ce qui a changé entre deux états : sert à l'écran de fin de séance
export function news(a, b) {
  const ev = []; if (b.lvl > a.lvl) ev.push({ k: 'lvl', l: b.lvl });
  if (b.boss && b.elan > a.elan) ev.push({ k: 'elan', n: b.elan }); return ev;
}

// ---- boutique : troisième valeur = prix en sous ; sans prix, c'est à toi dès le départ
export const ARTICLES = {
  genre: [['homme', 'Un homme'], ['femme', 'Une femme'], ['neutre', 'Neutre']], build: [['elance', 'Élancée'], ['athletique', 'Athlétique'], ['massif', 'Massive']],
  hair: [['court', 'Courts'], ['rase', 'Rasés'], ['meche', 'Mèche'], ['carre', 'Carré'], ['long', 'Longs'], ['queue', 'Queue'], ['chignon', 'Chignon'], ['tresses', 'Tresses'], ['afro', 'Afro'], ['boucles', 'Boucles'], ['voile', 'Voile']], beard: [['', 'Aucune'], ['courte', 'Courte'], ['moustache', 'Moustache'], ['pleine', 'Pleine']],
  // Chaque objet payant rapporte plus : [identifiant, nom, prix, catégorie de mission, bonus]
  top: [['pull', 'Pull'], ['maillot', 'Sans manches'], ['capuche', 'Capuche'], ['tunique', 'Tunique'], ['manteau', 'Manteau'], ['tablier', 'Tablier de forge', 120, 'street', .1], ['mariniere', 'Marinière', 160, 'climb', .1], ['habit', 'Habit de la Deffence', 700, 'tous', .15], ['plastron', 'Plastron', 1500, 'street', .4]],
  bottom: [['pantalon', 'Pantalon'], ['short', 'Short'], ['jupe', 'Jupe'], ['collant', 'Collant'], ['bouffant', 'Bouffant', 140, 'climb', .08], ['cuissard', 'Cuissard', 300, 'run', .15], ['jambieres', 'Jambières', 800, 'street', .25]],
  shoes: [['souliers', 'Souliers'], ['bottes', 'Bottes'], ['chaussons', 'Chaussons'], ['sabots', 'Sabots', 60, 'street', .05], ['foulees', 'Semelles rouges', 200, 'run', .15], ['grimpe', 'Chaussons pointus', 200, 'climb', .15], ['ailees', 'Chaussures ailées', 1600, 'run', .45]],
  head: [['', 'Rien'], ['bonnet', 'Bonnet'], ['casquette', 'Casquette'], ['lunettes', 'Lunettes'], ['bandeau', 'Bandeau', 60, 'run', .05], ['capuchon', 'Capuchon', 180, 'tous', .05], ['chapeau', 'Chapeau', 420, 'tous', .1], ['haut', 'Haut-de-forme', 950, 'tous', .2], ['plumet', 'Plumet', 1200, 'run', .35], ['heaume', 'Heaume', 1300, 'street', .35], ['couronne', 'Couronne', 3000, 'tous', .5]],
  hands: [['', 'Rien'], ['bandes', 'Bandes', 50, 'climb', .05], ['gants', 'Gants', 80, 'street', .08], ['poids', 'Poids en fonte', 350, 'street', .18], ['griffes', 'Griffes', 900, 'climb', .3]],
  back: [['', 'Rien'], ['sac', 'Sac à dos'], ['corde', 'Corde', 90, 'climb', .08], ['sacoche', 'Sacoche', 150, 'run', .1], ['pof', 'Sac à craie', 260, 'climb', .14], ['marteau', 'Marteau', 420, 'street', .18], ['echelle', 'Échelle', 450, 'climb', .18], ['cape', 'Cape', 1100, 'tous', .22], ['ailes', 'Ailes de papier', 2500, 'tous', .4]]
};
export const acquis = (p, slot, id) => { const a = ARTICLES[slot]?.find(x => x[0] === id); return !a || !a[2] || (p.achats || {})[`${slot}:${id}`] != null || (p.inv || []).includes(`${slot}:${id}`); };
// Ce que rapporte la tenue portée : 1 = paie normale, 1,25 = un quart de plus
export function bonus(l = {}) { const o = { run: 1, street: 1, climb: 1 }; for (const s of ['top', 'bottom', 'shoes', 'head', 'hands', 'back']) { const a = ARTICLES[s].find(x => x[0] === l[s]); if (a?.[4]) for (const c in o) if (a[3] === 'tous' || a[3] === c) o[c] += a[4]; } for (const c in o) o[c] = Math.round(o[c] * 100) / 100; return o; }
