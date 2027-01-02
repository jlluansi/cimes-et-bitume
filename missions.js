// Les missions : ce que la taverne propose, ce qu'il faut faire, et où on en est.
// Deux façons de gagner : sur la durée (enchaîner), ou en intensité (une seule séance qui compte).
import { num, iso, addDays, day, nbVoies, cotes, STYLES, SALLE } from './regles.js';
import { CLIENTS, PREMIERES, RATES } from './histoire.js';
export const CAT = { run: 'Course à pied', street: 'Renforcement', climb: 'Escalade' };
export const TY = { duree: 'Sur la durée', intense: 'En intensité' };
export const NIV = ['', 'Facile', 'Moyen', 'Dur'];
export const catDe = t => t === 'hike' ? 'run' : CAT[t] ? t : null;      // une rando compte comme une course
const ar = (v, p) => Math.round(v / p) * p, moy = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0, haut = L => Math.max(0, ...L), cl = (v, a, b) => Math.max(a, Math.min(b, v));
const blocs = s => nbVoies(s) || Math.round((s.dur || 0) / 8), niveau = s => s.ech === 'salle' ? haut((s.gr || []).map(g => SALLE.indexOf(g[0]) + 1)) : 0;

// Ce que le joueur sait faire, d'après ses six dernières semaines dans cette catégorie
export function forme(cat, L, auj) {
  const R = L.filter(s => catDe(s.t) === cat && s.d > addDays(auj, -42)), sem = new Set(R.map(s => s.d)).size, d0 = R.length ? Math.max(1, Math.min(6, Math.ceil((day(auj) - day(R.reduce((a, s) => s.d < a ? s.d : a, auj)) + 864e5) / 6048e5))) : 1, courses = R.filter(s => s.t === 'run' && s.km >= 2 && s.dur), st = {}; for (const s of R) for (const g of s.gr || []) if (g[1]) st[g[1]] = (st[g[1]] || 0) + g[2];
  return { n: R.length, freq: R.length > 1 ? cl(sem / d0, .5, d0 < 3 ? 2.5 : 5) : 1, km: haut(R.map(s => s.km || 0)), kmm: moy(R.map(s => s.km || 0)), dur: haut(R.map(s => s.dur || 0)), durm: moy(R.map(s => s.dur || 0)), bl: haut(R.map(blocs)), blm: moy(R.map(blocs)), niv: haut(R.map(niveau)), al: courses.length > 2 ? moy(courses.slice(-6).map(s => s.dur / s.km)) : 0, st };
}
const P = { run: { km: 4, dur: 30 }, street: { dur: 30 }, climb: { dur: 75, bl: 10 } };
// Une mission de chaque sorte, réglée sur le joueur. i fait tourner les modèles.
function modele(cat, ty, lv, i, f) {
  const sf = f.n > 2; let k, q, lim, st;
  if (ty === 'duree') {
    if (lv === 3 ? i % 2 === 0 : i % 3 !== 2) { k = 'seances'; q = lv === 1 ? f.freq >= 2.5 ? 3 : 2 : lv === 2 ? cl(Math.round(f.freq * 2), 3, 8) : cl(Math.round(f.freq * 4), 5, 16); lim = cl(Math.ceil(q / f.freq * 7 * [0, 1.5, 1.35, 1.2][lv] * (f.freq < 1 ? 1.25 : 1)), 7, [0, 28, 35, 42][lv]); }
    else { const par = cat === 'run' ? Math.max(P.run.km, sf ? f.kmm : 0) : cat === 'street' ? Math.max(P.street.dur, sf ? f.durm : 0) : Math.max(P.climb.bl, sf ? f.blm : 0), sm = lv === 3 ? 4 : 2; k = 'cumul'; q = ar(par * Math.max(1, f.freq) * sm * .85, cat === 'climb' ? 5 : cat === 'run' ? 1 : 30); lim = sm * 7; }
  } else {
    const M = { run: ['km1', 'min1', ...(f.al ? ['allure'] : [])], street: ['min1', 'focus1'], climb: ['bl1', 'style1', 'niv1', 'min1'] }[cat]; k = M[i % M.length]; lim = lv === 3 ? 14 : 10; const vis = (mo, ha) => [0, mo * .9, mo * .55 + ha * .45, ha * 1.03][lv];
    if (k === 'km1') q = sf ? Math.max(2, ar(vis(f.kmm, f.km), .5)) : [0, 3, 5, 10][lv]; if (k === 'min1') q = cat === 'climb' ? (sf ? cl(ar(vis(f.durm, f.dur), 5), 40, 150) : [0, 60, 90, 120][lv]) : sf ? cl(ar(vis(f.durm, f.dur), 5), 15, 120) : [0, 30, 45, 60][lv];
    if (k === 'allure') { q = Math.round(f.al * [0, 1.03, 1, .97][lv] * 12) / 12; st = Math.max(3, Math.round(Math.min(f.kmm, f.km * .7))); } if (k === 'focus1') q = [0, 2, 3, 4][lv]; if (k === 'bl1') q = sf && f.bl ? Math.max(4, Math.round(vis(f.blm, f.bl))) : [0, 8, 14, 20][lv]; if (k === 'niv1') q = f.niv ? cl(f.niv + lv - 2, 2, 8) : [0, 3, 4, 5][lv];
    if (k === 'style1') { const S = ['devers', 'dalle', 'reta', 'vertical', 'arete', 'toit'].sort((a, b) => (f.st[a] || 0) - (f.st[b] || 0)); st = S[i % 3]; q = [0, 3, 5, 8][lv]; }
  } return { cat, ty, lv, k, q, lim, st };
}
// La paie suit l'effort : plus il faut de séances ou plus c'est dur, plus ça rapporte. Le malus est toujours plus petit.
function prix(m, f) { const par = { run: Math.max(P.run.km, f.kmm || 0), street: Math.max(P.street.dur, f.durm || 0), climb: Math.max(P.climb.bl, f.blm || 0) }[m.cat], n = m.k === 'seances' ? m.q : m.k === 'cumul' ? m.q / par : 1; const pay = m.ty === 'duree' ? 24 * n * (1 + .08 * Math.min(n, 12)) : [0, 45, 75, 120][m.lv]; return { pay: ar(pay, 5), mal: ar(pay * (m.ty === 'duree' ? .5 : .6), 5) }; }
// Les quatre affiches d'une catégorie
export function affiches(p, d, cat) {
  const f = forme(cat, d.liste, d.auj), tr = p.tour?.[cat] || 0, pris = (p.missions || []).filter(m => m.cat === cat && !m.etat), n = (p.missions || []).filter(m => m.cat === cat).length + tr;
  const h = f.n < 3 ? 2 : 3; // pas de mission dure avant trois séances notées dans la catégorie
  return [['duree', h < 3 ? 1 : 1 + n % 2], ['duree', h], ['intense', h < 3 ? 1 : 1 + (n + 1) % 2], ['intense', h]].map(([ty, lv], j) => { let i = n + j, m; for (let e = 0; e < 5; e++, i++) { m = modele(cat, ty, lv, i, f); if (!pris.some(x => x.k === m.k && x.st === m.st && x.ty === ty)) break; } const T = CLIENTS[cat][ty], x = (n + (j % 2)) % T.length; return { ...m, ...prix(m, f), id: `${cat}${j}-${n}`, x }; });
}
export const premieres = () => Object.keys(CAT).map(cat => ({ cat, ty: 'intense', lv: 1, k: 'min1', q: { run: 20, street: 20, climb: 40 }[cat], lim: 7, pay: 60, mal: 0, x: -1, id: 'prem-' + cat }));
export const textes = m => m.x < 0 ? PREMIERES[m.cat] : CLIENTS[m.cat][m.ty][m.x] || CLIENTS[m.cat][m.ty][0];
export const rate = m => textes(m).x || RATES[(m.q + m.lim) % RATES.length];
export const accepter = (m, auj, t = Date.now()) => ({ ...m, at: t, d0: auj, fin: addDays(auj, m.lim), etat: '' });

// ---- dire ce qu'il faut faire
const mn = a => `${Math.floor(a)}:${String(Math.round(a % 1 * 60) % 60).padStart(2, '0')}`, U = { run: 'km', street: 'min', climb: 'blocs' }, NOM = { run: ['course', 'courses'], street: ['séance de renforcement', 'séances de renforcement'], climb: ['séance d’escalade', 'séances d’escalade'] };
export const duree = q => q % 60 === 0 ? q === 60 ? 'une heure' : q / 60 === 2 ? 'deux heures' : `${q / 60} h` : q > 60 ? `${Math.floor(q / 60)} h ${String(q % 60).padStart(2, '0')}` : `${q} min`;
// Un cumul se lit en heures : 7 h, 2 h 30
const hm = q => { q = Math.round(q); return q < 60 ? `${q} min` : `${Math.floor(q / 60)} h${q % 60 ? ' ' + String(q % 60).padStart(2, '0') : ''}`; };
export const but = m => ({ seances: () => `Enchaîner ${m.q} ${NOM[m.cat][1]}`, cumul: () => m.cat === 'street' ? `Cumuler ${hm(m.q)} de renforcement` : `Cumuler ${num(m.q, 0)} ${m.cat === 'run' ? 'km' : 'blocs ou voies'}`, km1: () => `Courir ${num(m.q)} km d’une traite`, min1: () => ({ run: `Courir ${duree(m.q)}`, street: `Une séance ${m.q === 60 ? 'd’' : 'de '}${duree(m.q)}`, climb: `Grimper ${duree(m.q)}` })[m.cat], allure: () => `${m.st} km à ${mn(m.q)} par km ou plus vite`, focus1: () => `Travailler ${m.q} zones dans la même séance`, bl1: () => `Réussir ${m.q} blocs dans la séance`, niv1: () => `Réussir un niveau ${m.q}`, style1: () => `${m.q} réussites en ${STYLES[m.st].toLowerCase()} dans la séance` })[m.k]();
export const delai = m => `en ${m.lim} jours`;
// ---- où on en est
const val = (m, s) => ({ seances: () => 1, cumul: () => m.cat === 'run' ? s.km || 0 : m.cat === 'street' ? s.dur || 0 : blocs(s), km1: () => s.km || 0, min1: () => s.dur || 0, allure: () => s.t === 'run' && s.km >= m.st - .05 && s.dur ? s.dur / s.km : 0, focus1: () => s.focus?.length || 0, bl1: () => blocs(s), niv1: () => niveau(s), style1: () => (s.gr || []).filter(g => g[1] === m.st).reduce((a, g) => a + g[2], 0) })[m.k]();
export function suivre(m, L, auj) {
  const V = L.filter(s => catDe(s.t) === m.cat && (s.log || s.ts || 0) >= m.at && s.d >= m.d0 && s.d <= m.fin && (m.k !== 'seances' || s.dur >= 10)).map(s => val(m, s)).filter(v => v > 0), v = m.ty === 'duree' ? V.reduce((a, b) => a + b, 0) : m.k === 'allure' ? V.length ? Math.min(...V) : 0 : haut(V), ok = m.k === 'allure' ? v > 0 && v <= m.q + 1e-6 : v >= m.q - 1e-6;
  return { ...m, v, essais: V.length, ok, t: ok ? 1 : m.k === 'allure' ? v ? cl(m.q / v, 0, .97) : 0 : cl(v / m.q, 0, 1), j: Math.round((day(m.fin) - day(auj)) / 864e5) };
}
export const compteur = m => { const q = { cumul: U[m.cat], km1: 'km', min1: 'min', bl1: 'blocs', style1: 'réussites', focus1: 'zones' }[m.k]; if (m.k === 'seances') return `<b>${m.v}</b> sur ${m.q}`; if ((m.k === 'cumul' && m.cat === 'street') || (m.k === 'min1' && m.q > 60)) return `<b>${hm(m.v)}</b> sur ${hm(m.q)}`; if (m.k === 'allure') return m.v ? `<b>${mn(m.v)}</b> pour ${mn(m.q)}` : `<b>–</b> pour ${mn(m.q)}`; if (m.k === 'niv1') return `<b>${m.v || '–'}</b> sur ${m.q}`; return `<b>${num(m.v, m.cat === 'run' && m.k !== 'min1' ? 1 : 0)}</b> sur ${num(m.q)} ${q}`; };
// Clôt les missions réussies ou dont le délai est passé. Rend ce qui vient de se jouer.
export function cloturer(p, d) { const E = []; if (p.gel) return E; for (const s of d.mis) { const m = p.missions.find(x => x.at === s.at && x.id === s.id); if (s.ok) { m.etat = 'gagne'; m.mu = d.mult[m.cat]; m.ret = d.retenue; m.gain = Math.round(m.pay * m.mu * (1 - m.ret)); m.df = d.auj; E.push({ ...s, ...m }); } else if (s.j < 0) { m.etat = 'rate'; m.df = d.auj; E.push({ ...s, ...m }); } } return E; }
// La pause : les délais attendent. À la reprise, chaque mission retrouve les jours perdus.
export function reprendre(p, auj) { const n = Math.max(0, Math.round((day(auj) - day(p.gel)) / 864e5)); for (const m of p.missions) if (!m.etat) m.fin = addDays(m.fin, n); p.gel = ''; return n; }
