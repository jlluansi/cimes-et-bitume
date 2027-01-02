// Toute l'image du jeu passe par ici : les décors, les icônes et les scènes.
// Pour enrichir un lieu plus tard : remplacer son image dans img/, ou ajouter une entrée à DECORS. Le reste du jeu ne change pas.
import { figure, GENS } from './perso.js';
// sol = la ligne où l'on marche, h = la taille d'une personne, en unités de l'image (1000 de large)
export const DECORS = {
  taverne: { sol: 850, h: 380 }, ventre: { sol: 850, h: 330 }, tours: { sol: 850, h: 270 }, cercle: { sol: 852, h: 290 }, deblais: { sol: 872, h: 290 }, deffence: { sol: 850, h: 290 }, assemblee: { sol: 905, h: 340 },
  nourrice: { H: 1333, c: 'xMidYMax slice' }, affiches: { H: 1333 }, cime: { H: 1333 }, dette: { H: 1333 }, coeur: { H: 1333, c: 'xMidYMid meet', nuit: 1 }
};
export const url = n => `img/${n}.webp`;
const pose = (l, x, sol, h, o = {}) => { const k = h / 190 * (l.e || 1); return `<g transform="translate(${x} ${sol}) scale(${o.miroir ? -k : k} ${k})"><g class="${o.cl || ''}">${figure(l, o)}</g></g>`; };
// Un lieu et ceux qui s'y trouvent. qui : les autres personnages, tournés vers le héros
export function scene(nom, { heros = null, qui = [], combat = null, alt = '' } = {}) {
  const D = DECORS[nom] || DECORS.taverne, H = D.H || 1000; if (D.H) return `<svg class="scene ${D.nuit ? 'nuit' : ''}" viewBox="0 0 1000 ${H}" preserveAspectRatio="${D.c || 'xMidYMid slice'}" role="img" aria-label="${alt}"><image href="${url(nom)}" width="1000" height="${H}"/></svg>`;
  const Q = qui.filter(q => GENS[q]), ol = Q.includes('olympe'), au = Q.filter(q => q !== 'olympe'), L = []; if (combat) L.push(pose(GENS[combat], 690, D.sol, D.h * 1.25, { miroir: 1, pose: 'garde', cl: 'rival' }), heros ? pose(heros, 300, D.sol, D.h * 1.25, { pose: 'garde', cl: 'moi' }) : '');
  else { const X = { 1: [660], 2: [610, 770], 3: [570, 700, 850] }[au.length] || []; if (ol) L.push(pose(GENS.olympe, au.length ? 235 : 620, D.sol, D.h, { miroir: !au.length })); au.forEach((q, i) => L.push(pose(GENS[q], X[i], D.sol, D.h, { miroir: 1 }))); if (heros) L.push(pose(heros, 370, D.sol, D.h)); }
  return `<svg class="scene" viewBox="0 ${D.sol + 64 - 790} 1000 790" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${alt}"><image href="${url(nom)}" width="1000" height="1000"/>${L.join('')}</svg>`;
}
// Le héros en route : deux bandes de ville qui défilent, et seize poses de marche
export const route = l => `<div class="route" data-route><i class="loin"></i><i class="pres"></i><svg viewBox="-108 -206 216 206" aria-hidden="true"><g>${figure(l, { pose: 'marche', cadre: 0 })}</g></svg></div>`;
let img = 0; export function marcher(l) { const g = document.querySelector('[data-route] svg g'); if (!g || document.hidden) return; img = (img + 1) % 48; g.innerHTML = figure(l, { pose: 'marche', cadre: img % 16, vent: img }); }

// ---------- les icônes : un trait d'encre, dessiné dans une case de 24
const I = {
  run: 'M14.5 4.5a1.6 1.6 0 1 0 .01 0M6 9.5l4-2.500 4 1-2.500 5 3.500 2.500-1 5M11.500 13.500l-2 3.500-5 .5M14 8.500l2 3 3.500.5', climb: 'M12 5.200a1.600 1.600 0 1 0 .01 0M12 9v5M12 10L7.500 6.500V3.500M12 10l4.500-1 1.500-4M12 14l-4 2 .5 5M12 14l4 1-1 4.500M20.500 3v18', street: 'M3 4h18M7 4v5l5 2.500L17 9V4M12 11.500V16l-2.500 5M12 16l2.500 5M12 7.600a1.500 1.500 0 1 0 .01 0', hike: 'M2.500 20L9.500 7l4 7 2.500-4 5.500 10zM7.200 11.500l2.300 1.500 2-1.500', autre: 'M5 12h.01M12 12h.01M19 12h.01',
  quete: 'M5 3.500h14v17l-3-2-2 2-2-2-2 2-2-2-3 2zM8.500 8h7M8.500 11.500h7M8.500 15h4', carte: 'M3 6l6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500zM9 3.500V18M15 6v14.500', stats: 'M4 20.500V13M10 20.500V4M16 20.500v-9M21.500 20.500h-20', heros: 'M12 3.500a3.800 3.800 0 1 0 .01 0M4.500 20.500c.5-5 3.500-7.500 7.500-7.500s7 2.500 7.500 7.500M9 13l3 3 3-3',
  sou: 'M12 3.500a8.500 8.500 0 1 0 .01 0M9 8.500h6M12 8.500v8M9.500 16.500h5', dette: 'M6 3.500h12v17l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500-2 1.500zM9 8h6M9 11.500h6M9 15h3', affiche: 'M5 5l14-1 .5 15L6 20.500zM12 2.500v4M8.500 10l7-.5M8.800 13.500l5-.3', poing: 'M5 11V8.500a1.700 1.700 0 0 1 3.400 0V7a1.700 1.700 0 0 1 3.400 0v.5a1.700 1.700 0 0 1 3.400 0V9a1.700 1.700 0 0 1 3.300.5v4.500c0 4-2.500 6.500-6.500 6.500S5 18 5 15zM8.400 8.500v3M11.800 7.500v4M15.200 8.500v3', esquive: 'M4 18c5 0 5-10 11-10h5M16.500 4.500L20 8l-3.500 3.500M4 12h4M4 7h6', garde: 'M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6zM12 3v18.500', lire: 'M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6zM12 9.500a2.500 2.500 0 1 0 .01 0', souffle: 'M3 9h11a3 3 0 1 0-3-3M3 13h15.500a2.800 2.800 0 1 1-2.800 2.800M3 17h7',
  coeur: 'M12 20.500C5 15.500 3 12 3 8.800A4.600 4.600 0 0 1 12 7a4.600 4.600 0 0 1 9 1.800c0 3.200-2 6.700-9 11.700zM12 7l-2 4 3.500 2-2 4', braise: 'M12 3c1 4 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.500 1.500-4 2.500-5 .5 2 1.500 2.500 2 2.500 1-3 .5-5.500 1-8.500z', temps: 'M12 3.500a8.500 8.500 0 1 0 .01 0M12 7.500V12l3 2', gourde: 'M9.500 3h5v3l2 2.500c1.500 2 1.500 12-4.500 12s-6-10-4.500-12l2-2.500zM8 13h8', prise: 'M4 14c0-5 3-9 8-9s8 3 8 7-4 7-9 7-7-1-7-5zM8.500 12.500c1.500-2.500 5-3 7-1', carnet: 'M6 3.500h12.500v17H6zM6 3.500v17M3.500 7.500H8M3.500 12H8M3.500 16.500H8M11.500 8h4', monde: 'M2.500 20L9.500 7l4 7 2.500-4 5.500 10z', camp: 'M4 6h16v14.500H4zM4 10.500h16M8 3v5M16 3v5M8 14.500h3', plus: 'M12 4.500v15M4.500 12h15', clou: 'M12 3a3 3 0 1 0 .01 0M12 9v11', ferme: 'M6 6l12 12M18 6L6 18'
};
export const ic = (k, cl = '') => `<svg class="ic ${cl}" viewBox="0 0 24 24" aria-hidden="true"><path d="${(I[k] || I.autre).replace(/(\.\d)00/g, '$1')}"/></svg>`;
