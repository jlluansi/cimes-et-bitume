// Essai rapide : des séances plausibles d'une touche, pour découvrir le jeu sans attendre des mois.
import { COT, FOCUS, num } from './regles.js';
const pick = (L, i) => L[i % L.length];
export function simulee(t, liste) {
  const n = liste.filter(s => s.t === t).length, v = [0, .6, -.5, .9, .2, -.8, .4][n % 7], prog = Math.min(n, 12);
  if (t === 'run') { const km = Math.round((6 + prog * .25 + v * 2) * 2) / 2, al = 6.1 - prog * .05 + v * .15; return { t, km, dur: Math.round(km * al), dplus: Math.round((60 + v * 40) / 10) * 10, hr: Math.round(152 + v * 9), hm: Math.round(174 + v * 6), feel: pick([2, 3, 2, 4], n), cal: Math.round(km * 68) }; }
  if (t === 'hike') { const km = Math.round(12 + v * 3), dp = Math.round((750 + prog * 30 + v * 250) / 10) * 10; return { t, km, dur: Math.round(km * 15 + dp / 8), dplus: dp, hr: Math.round(128 + v * 8), hm: Math.round(158 + v * 8), feel: pick([3, 4], n), cal: Math.round(km * 85 + dp * .5) }; }
  if (t === 'climb') { const b = Math.min(COT.length - 4, 5 + Math.floor(prog / 3)), voie = n % 3 === 2, k = voie ? [2, 2, 1] : [5, 4, 2], asc = {}; k.forEach((x, i) => { asc[COT[b + i]] = x + (v > .5 && !i ? 1 : 0); }); return { t, kind: voie ? 'voie' : 'bloc', asc, dur: 90 + Math.round(v * 3) * 5, feel: pick([2, 3, 3, 5], n), hr: Math.round(118 + v * 7), hm: Math.round(155 + v * 8) }; }
  const f = pick([['tirer', 'gainage'], ['pousser', 'jambes'], ['figures', 'tirer']], n), ex = { tirer: ['Tractions', 9], pousser: ['Dips', 12], gainage: ['Gainage (s)', 60], jambes: ['Squats', 25], figures: ['Front lever (s)', 6] };
  return { t: 'street', focus: f, ex: f.map(k => ({ n: ex[k][0], s: 4, r: ex[k][1] + Math.floor(prog / 2), c: 0 })), dur: 50 + Math.round(v * 2) * 5, feel: pick([3, 2, 4], n), hr: Math.round(124 + v * 6), hm: Math.round(160 + v * 6) };
}
export const apercu = s => s.t === 'run' ? `${num(s.km)} km en ${s.dur} min` : s.t === 'hike' ? `${num(s.km)} km, ${num(s.dplus, 0)} m de dénivelé` : s.t === 'climb' ? `${Object.values(s.asc).reduce((a, b) => a + b, 0)} ${s.kind === 'voie' ? 'voies' : 'blocs'}, jusqu’au ${Object.keys(s.asc).pop()}` : `${s.dur} min : ${s.focus.map(f => FOCUS[f].toLowerCase()).join(' et ')}`;

// ---- avis
export const QUEST = [['histoire', 'L’histoire'], ['combat', 'Les combats'], ['sport', 'Le suivi du sport'], ['image', 'L’image et la fluidité'], ['clair', 'Savoir quoi faire']];
export const texteAvis = (a, infos) => `Mon avis sur Cimes et Bitume (version test)\n\n${QUEST.map(([k, n]) => `${n} : ${a.n[k] ? `${a.n[k]}/5` : 'pas de note'}`).join('\n')}${a.mieux?.trim() ? `\n\nCe qui m’a plu : ${a.mieux.trim()}` : ''}${a.moins?.trim() ? `\n\nCe qui m’a gêné : ${a.moins.trim()}` : ''}\n\n${infos}`;
export async function envoyer(txt) {
  try { if (navigator.share) { await navigator.share({ text: txt }); return 'partage'; } } catch (e) { if (e?.name === 'AbortError') return 'annule'; }
  try { await navigator.clipboard.writeText(txt); return 'copie'; } catch { /* voie suivante */ }
  try { const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0;font-size:16px'; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); t.setSelectionRange(0, 1e5); const ok = document.execCommand('copy'); t.remove(); if (ok) return 'copie'; } catch { /* rien */ }
  return 'main';
}
