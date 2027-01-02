// Essai rapide : des séances plausibles d'une touche, pour découvrir le jeu sans attendre des mois.
import { FOCUS, num, nbVoies, maxi } from './regles.js';
const pick = (L, i) => L[i % L.length];
export function simulee(t, liste) {
  const n = liste.filter(s => s.t === t).length, v = [0, .6, -.5, .9, .2, -.8, .4][n % 7], prog = Math.min(n, 12);
  if (t === 'run') { const km = Math.round((6 + prog * .25 + v * 2) * 2) / 2, al = 6.1 - prog * .05 + v * .15; return { t, km, dur: Math.round(km * al), dplus: Math.round((60 + v * 40) / 10) * 10, hr: Math.round(152 + v * 9), hm: Math.round(174 + v * 6), feel: pick([2, 3, 2, 4], n), cal: Math.round(km * 68) }; }
  if (t === 'hike') { const km = Math.round(12 + v * 3), dp = Math.round((750 + prog * 30 + v * 250) / 10) * 10; return { t, km, dur: Math.round(km * 15 + dp / 8), dplus: dp, hr: Math.round(128 + v * 8), hm: Math.round(158 + v * 8), feel: pick([3, 4], n), cal: Math.round(km * 85 + dp * .5) }; }
  if (t === 'climb') { const b = Math.min(5, 2 + Math.floor(prog / 4)), voie = n % 4 === 3, K = voie ? [2, 1, 1] : [4, 3, 2], ST = [['dalle', 'devers', 'devers'], ['vertical', 'reta', 'arete'], ['devers', 'toit', 'devers'], ['diedre', 'vertical', 'dalle']][n % 4], gr = K.map((x, i) => [String(b + i), ST[i], x + (v > .5 && !i ? 1 : 0)]); return { t, kind: voie ? 'voie' : 'bloc', ech: 'salle', gr, dur: 90 + Math.round(v * 3) * 5, feel: pick([2, 3, 3, 5], n), hr: Math.round(118 + v * 7), hm: Math.round(155 + v * 8) }; }
  const f = pick([['tirer', 'gainage'], ['pousser', 'jambes'], ['figures', 'tirer']], n), ex = { tirer: ['Tractions', 9], pousser: ['Dips', 12], gainage: ['Gainage (s)', 60], jambes: ['Squats', 25], figures: ['Front lever (s)', 6] };
  return { t: 'street', focus: f, ex: f.map(k => ({ n: ex[k][0], s: 4, r: ex[k][1] + Math.floor(prog / 2), c: 0 })), dur: 50 + Math.round(v * 2) * 5, feel: pick([3, 2, 4], n), hr: Math.round(124 + v * 6), hm: Math.round(160 + v * 6) };
}
// La séance qu'il faut pour faire avancer une mission
export function visee(m, liste) { const t = m.cat, s = simulee(t, liste); if (m.k === 'seances' || m.k === 'cumul') return s; if (m.k === 'km1') { const r = s.dur / s.km; s.km = m.q; s.dur = Math.round(m.q * r); } if (m.k === 'min1') { if (s.km) s.km = Math.round(s.km * m.q / s.dur * 10) / 10; s.dur = m.q; } if (m.k === 'allure') { s.km = m.st; s.dur = Math.floor(m.st * m.q); } if (m.k === 'focus1') s.focus = ['tirer', 'pousser', 'gainage', 'jambes', 'figures'].slice(0, m.q); if (m.k === 'bl1') s.gr = [['3', 'vertical', Math.ceil(m.q / 2)], ['4', 'dalle', Math.floor(m.q / 2)]]; if (m.k === 'niv1') s.gr = [...s.gr.filter(g => +g[0] < m.q), [String(m.q), 'devers', 1]]; if (m.k === 'style1') s.gr = [...s.gr, ['3', m.st, m.q]]; return s; }
export const apercu = s => s.t === 'run' ? `${num(s.km)} km en ${s.dur} min` : s.t === 'hike' ? `${num(s.km)} km, ${num(s.dplus, 0)} m de dénivelé` : s.t === 'climb' ? `${nbVoies(s)} ${s.kind === 'voie' ? 'voies' : 'blocs'}, jusqu’au niveau ${maxi(s)}` : `${s.dur} min : ${s.focus.map(f => FOCUS[f].toLowerCase()).join(' et ')}`;

// ---- avis
export const QUEST = [['histoire', 'L’histoire et les textes'], ['missions', 'Les missions et l’argent'], ['combat', 'Les combats'], ['sport', 'Noter son sport'], ['clair', 'Savoir quoi faire']];
export const texteAvis = (a, infos) => `Mon avis sur Cimes et Bitume (version test)\n\n${QUEST.map(([k, n]) => `${n} : ${a.n[k] ? `${a.n[k]}/5` : 'pas de note'}`).join('\n')}${a.mieux?.trim() ? `\n\nCe qui m’a plu : ${a.mieux.trim()}` : ''}${a.moins?.trim() ? `\n\nCe qui m’a gêné : ${a.moins.trim()}` : ''}\n\n${infos}`;
export async function envoyer(txt) {
  try { if (navigator.share) { await navigator.share({ text: txt }); return 'partage'; } } catch (e) { if (e?.name === 'AbortError') return 'annule'; }
  try { await navigator.clipboard.writeText(txt); return 'copie'; } catch { /* voie suivante */ }
  try { const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0;font-size:16px'; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); t.setSelectionRange(0, 1e5); const ok = document.execCommand('copy'); t.remove(); if (ok) return 'copie'; } catch { /* rien */ }
  return 'main';
}
