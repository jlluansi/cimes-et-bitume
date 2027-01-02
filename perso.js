// Le personnage, dessiné à l'encre et entièrement calculé : aucune image à charger.
// Pour l'enrichir plus tard, il suffit de remplacer figure() : le reste du jeu ne connaît que cette fonction.
// Repère : centimètres, pieds en y = 0, profil tourné vers la droite.
export const TONS = { noir: '#0e0d0f', fusain: '#4a474d', gris: '#8d8990', craie: '#cfcbc4', papier: '#faf9f6' };
export const PEAUX = ['#faf4ec', '#ecdccb', '#d3b698', '#ad8763', '#7c5a40', '#4c3628'];
export const CHEVEUX = ['#0e0d0f', '#4b3a30', '#8d8990', '#d9c9a6', '#f4f2ee'];
const ROUGE = '#d62818', ENCRE = '#0e0d0f', PAPIER = '#faf9f6';
// Seize images de marche : cou, tête, épaule/coude/poignet gauches puis droits, hanche/genou/cheville gauches puis droites
const OS = [[7.8,158.8,11,166,9,145.7,-6.2,125.1,-0.8,99.9,3.9,146.3,3.8,120.5,24.5,109.2,-0.5,98.3,19.5,59.1,30.9,12.9,-0.5,98.3,-8.9,55.1,-34.8,15.2],[7.9,159.1,11,166.3,8.8,146,-5.9,125,0.3,100,4.1,146.6,3.4,120.7,23.9,108.7,-0.5,98.6,18.6,58.9,23.8,11.7,-0.5,98.6,-7.7,55.2,-41.1,21.3],[7.9,158.6,11,165.8,8.3,145.6,-5,123.6,3.5,99.4,4.7,146.1,2.2,120.3,21.8,106.1,-0.5,98.1,17.2,57.8,16.8,10.3,-0.5,98.1,-2.6,54.2,-41.4,26.6],[7.9,160,11,167.1,7.5,147.1,-3.5,123.7,8.2,101,5.5,147.3,0.4,121.9,18.3,104.8,-0.5,99.4,14.4,58,11.2,10.6,-0.5,99.4,5.3,55.8,-35.2,31],[7.9,160.1,11,167.3,6.5,147.4,-1.6,122.8,13.5,102.6,6.5,147.4,-1.6,122.8,13.5,102.6,-0.5,99.6,10,56.9,5.6,9.5,-0.5,99.6,13.1,57.8,-22.8,26.6],[7.9,160.1,11,167.3,5.5,147.4,0.4,122.1,18.3,104.9,7.5,147.2,-3.5,123.9,8.2,101.2,-0.5,99.6,4.5,55.9,-2,8.8,-0.5,99.6,18.4,59.8,-3.5,17.6],[7.9,159.5,11,166.7,4.7,147,2.2,121.2,21.8,107,8.3,146.6,-5,124.5,3.5,100.3,-0.5,99,-1.5,55,-12.4,8.8,-0.5,99,20.8,60.5,18.3,13],[7.9,158.3,11,165.5,4.1,145.8,3.4,120,23.9,108,8.8,145.3,-5.9,124.3,0.3,99.3,-0.5,97.8,-6.4,54.2,-24.1,10.1,-0.5,97.8,20.7,59.2,32.1,13.1],[7.8,158.8,11,166,3.9,146.3,3.8,120.5,24.5,109.2,9,145.7,-6.2,125.1,-0.8,99.9,-0.5,98.3,-8.9,55.1,-34.8,15.2,-0.5,98.3,19.5,59.1,30.9,12.9],[7.9,159.1,11,166.3,4.1,146.6,3.4,120.7,23.9,108.7,8.8,146,-5.9,125,0.3,100,-0.5,98.6,-7.7,55.2,-41.1,21.3,-0.5,98.6,18.6,58.9,23.8,11.7],[7.9,158.6,11,165.8,4.7,146.1,2.2,120.3,21.8,106.1,8.3,145.6,-5,123.6,3.5,99.4,-0.5,98.1,-2.6,54.2,-41.4,26.6,-0.5,98.1,17.2,57.8,16.8,10.3],[7.9,160,11,167.1,5.5,147.3,0.4,121.9,18.3,104.8,7.5,147.1,-3.5,123.7,8.2,101,-0.5,99.4,5.3,55.8,-35.2,31,-0.5,99.4,14.4,58,11.2,10.6],[7.9,160.1,11,167.3,6.5,147.4,-1.6,122.8,13.5,102.6,6.5,147.4,-1.6,122.8,13.5,102.6,-0.5,99.6,13.1,57.8,-22.8,26.6,-0.5,99.6,10,56.9,5.6,9.5],[7.9,160.1,11,167.3,7.5,147.2,-3.5,123.9,8.2,101.2,5.5,147.4,0.4,122.1,18.3,104.9,-0.5,99.6,18.4,59.8,-3.5,17.6,-0.5,99.6,4.5,55.9,-2,8.8],[7.9,159.5,11,166.7,8.3,146.6,-5,124.5,3.5,100.3,4.7,147,2.2,121.2,21.8,107,-0.5,99,20.8,60.5,18.3,13,-0.5,99,-1.5,55,-12.4,8.8],[7.9,158.3,11,165.5,8.8,145.3,-5.9,124.3,0.3,99.3,4.1,145.8,3.4,120,23.9,108,-0.5,97.8,20.7,59.2,32.1,13.1,-0.5,97.8,-6.4,54.2,-24.1,10.1]];
const DEBOUT = [6, 159, 8.5, 166.5, 3, 146, -3, 121, 5, 100, 4, 146, -4, 121, 4, 99, -.5, 98, -1, 55, -10, 11, -.5, 98, 4, 55, 6, 11];
const GARDE = [11, 150, 16, 157, 9, 138, 20, 118, 35, 132, 6, 137, 8, 113, 27, 122, -3, 90, 20, 56, 18, 11, -4, 90, -8, 48, -32, 13];
const ASSIS = [-2, 117, 1, 124, -5, 104, -3, 79, 18, 71, -4, 104, -4, 78, 16, 69, -10, 55, 32, 54, 34, 11, -10, 55, 30, 52, 27, 11];
const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };

const f1 = v => (Math.round(v * 10) / 10), P = (x, y) => `${f1(x)} ${f1(-y)}`;
const poly = (L, ferme = true) => 'M' + L.map(p => P(...p)).join('L') + (ferme ? 'Z' : '');
// Courbe qui passe par tous les points ; t règle la souplesse (0 = segments droits)
function courbe(L, ferme = true, t = .5) {
  const n = L.length, q = i => ferme ? L[(i + n) % n] : L[Math.max(0, Math.min(n - 1, i))]; let s = 'M' + P(...L[0]);
  for (let i = 0; i < (ferme ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), k = t / 3; s += `C${P(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k)} ${P(c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k)} ${P(...c)}`; } return s + (ferme ? 'Z' : '');
}
// Un membre : une ligne de points, chacun avec sa largeur
function membre(L, t = .9) {
  const g = [], d = []; L.forEach(([x, y, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; g.push([x - dy / m * w / 2, y + dx / m * w / 2]); d.push([x + dy / m * w / 2, y - dx / m * w / 2]); }); return courbe([...g, ...d.reverse()], true, t);
}
const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function figure(l, { pose = 'debout', cadre = 0, vent = null } = {}) {
  const J0 = pose === 'marche' ? OS[((cadre % 16) + 16) % 16] : { garde: GARDE, assis: ASSIS }[pose] || DEBOUT, j = Array.from({ length: 14 }, (_, i) => [J0[i * 2], J0[i * 2 + 1]]), [cou, tete, eL, cL, pL, eR, cR, pR, hL, gL, aL, hR, gR, aR] = j;
  const fem = l.genre === 'femme', hom = l.genre === 'homme', k = { elance: .88, athletique: 1, massif: 1.2 }[l.build] || 1, W = (l.carrure || 1) * k, out = [];
  const tone = c => TONS[c] || c || TONS.noir, T = tone(l.topT), B = tone(l.bottomT), S = tone(l.shoeT), peau = PEAUX[l.skin] || l.skin || PEAUX[1], chev = CHEVEUX[l.hairT] || l.hairT || CHEVEUX[0], clair = c => lum(c) > .62;
  // Un aplat : bordé d'encre s'il est clair, détaché par un filet de papier s'il est sombre
  const ap = (d, c, o = {}) => out.push(`<path d="${d}" fill="${c}" stroke="${o.s || (clair(c) ? ENCRE : PAPIER)}" stroke-width="${o.w ?? (clair(c) ? 1.5 : 1.1)}"/>`), tr = (d, c = ENCRE, w = 1.4) => out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`), sur = c => clair(c) ? ENCRE : PAPIER;
  const marche = pose === 'marche', haut = l.top, bas = l.bottom, manches = haut !== 'maillot', long = ['manteau', 'habit'].includes(haut), mi = ['tunique', 'tablier'].includes(haut);

  // écharpe : le pan qui vole
  if (l.echarpe !== 0) { const n = 9, ph = (vent ?? cadre) / 16 * Math.PI * 2, L = [], lon = marche ? 84 : pose === 'garde' ? 62 : 0; if (lon) for (let i = 0; i <= n; i++) { const t = i / n; L.push([cou[0] - 6 - lon * t, cou[1] - 1 + 7 * t ** .8 * Math.sin(6.6 * t - ph) + 5 * t - 7 * t * t, 7.5 + 4.5 * t]); } else for (let i = 0; i <= 6; i++) { const t = i / 6; L.push([cou[0] - 7 - 7 * t - 2 * Math.sin(t * 4 + ph), cou[1] - 2 - 46 * t, 8 + 2.5 * t]); } out.ec = membre(L, 1); }
  // dos : ce qu'on porte derrière
  const dos = entre(cou, hR, .32); dos[0] -= 11 * W; const D = l.back;
  if (D === 'cape') ap(courbe([[cou[0] + 2, cou[1] - 3], [cou[0] - 11, cou[1] - 8], [dos[0] - 9, dos[1] - 22], [Math.min(gL[0], gR[0]) - 24, 48], [Math.min(gL[0], gR[0]) - 26, 30], [Math.max(gL[0], gR[0]) - 6, 30], [dos[0] + 14, dos[1] - 20]], true, .7), tone('fusain'));
  if (D === 'ailes') { const b = entre(cou, hR, .22), v = marche ? Math.sin(cadre / 16 * Math.PI * 4) * 6 : 0; for (const q of [0, 1, 2, 3]) ap(courbe([[b[0] - 6, b[1] + 4 - q * 9], [b[0] - 34 + q * 3, b[1] + 42 - q * 17 + v], [b[0] - 58 + q * 7, b[1] + 46 - q * 21 + v * 1.5], [b[0] - 46 + q * 5, b[1] + 14 - q * 15 + v], [b[0] - 8, b[1] - 9 - q * 9]], true, .8), q % 2 ? TONS.craie : TONS.papier); }
  if (out.ec) out.push(`<path d="${out.ec}" fill="${ROUGE}"/>`);
  if (D === 'echelle') { const a = [dos[0] - 12, 62], b = [dos[0] + 4, 196]; for (const q of [0, 9]) tr(poly([[a[0] + q, a[1]], [b[0] + q, b[1]]], false), ENCRE, 3); for (let i = 1; i < 9; i++) { const p = entre(a, b, i / 9); tr(poly([p, [p[0] + 9, p[1]]], false), ENCRE, 2.2); } }
  if (D === 'sac') ap(courbe([[dos[0] + 4, dos[1] + 17], [dos[0] - 12, dos[1] + 15], [dos[0] - 18, dos[1] - 4], [dos[0] - 16, dos[1] - 24], [dos[0] + 3, dos[1] - 26]], true, .6), tone('fusain'));
  if (D === 'cartable') { ap(poly([[dos[0] + 4, dos[1] + 16], [dos[0] - 17, dos[1] + 14], [dos[0] - 18, dos[1] - 18], [dos[0] + 3, dos[1] - 17]]), tone('craie')); tr(poly([[dos[0] + 3, dos[1]], [dos[0] - 17, dos[1] - 2]], false)); tr(poly([[dos[0] - 7, dos[1] + 4], [dos[0] - 7, dos[1] - 7]], false), ENCRE, 2.4); }

  const bras = (e, c, p) => {
    const m = [(p[0] - c[0]), (p[1] - c[1])], n = Math.hypot(...m) || 1, u = [m[0] / n, m[1] / n], main = [p[0] + u[0] * 5, p[1] + u[1] * 5], ga = l.hands === 'gants', bd = l.hands === 'bandes';
    const mn = () => { ap(courbe([[p[0] - u[1] * 3.4, p[1] + u[0] * 3.4], [main[0] - u[1] * 4.3, main[1] + u[0] * 4.3], [main[0] + u[0] * 5, main[1] + u[1] * 5], [main[0] + u[1] * 4.3, main[1] - u[0] * 4.3], [p[0] + u[1] * 3.2, p[1] - u[0] * 3.2]], true, .9), ga ? tone('noir') : peau); if (l.hands === 'griffes') for (const t of [-3, 0, 3]) tr(poly([[main[0] + u[0] * 2 - u[1] * t, main[1] + u[1] * 2 + u[0] * t], [main[0] + u[0] * 13 - u[1] * t * 1.2, main[1] + u[1] * 13 + u[0] * t * 1.2]], false), ENCRE, 1.8); if (bd) for (const t of [.2, .9, 1.6]) tr(poly([[p[0] - u[1] * 3.8 + u[0] * t * 4, p[1] + u[0] * 3.8 + u[1] * t * 4], [p[0] + u[1] * 3.8 + u[0] * t * 4, p[1] - u[0] * 3.8 + u[1] * t * 4]], false), lum(peau) > .5 ? ENCRE : PAPIER, 1.5); };
    const w = (fem ? 9.6 : 11.4) * W ** .8, L = [[e[0], e[1] + 2, w * .95], [...entre(e, c, .35), w * 1.06], [...c, w * .84], [...entre(c, p, .4), w * .84], [...p, w * .6]];
    if (!manches) { mn(); ap(membre(L), peau); } else { mn(); L[4][2] = w * .78; ap(membre(L), haut === 'plastron' ? tone('craie') : T); if (haut === 'mariniere') for (let i = 1; i < 7; i++) { const t = i / 7, q = t < .5 ? entre(e, c, t * 2) : entre(c, p, t * 2 - 1), d = t < .5 ? [c[0] - e[0], c[1] - e[1]] : m, nn = Math.hypot(...d); tr(poly([[q[0] - d[1] / nn * w * .44, q[1] + d[0] / nn * w * .44], [q[0] + d[1] / nn * w * .44, q[1] - d[0] / nn * w * .44]], false), sur(T), 2); } }
  };
  const jambe = (h, g, a) => {
    const nu = bas === 'short' || bas === 'jupe' || bas === 'cuissard', w = W ** .7, gr = { collant: .86, bouffant: 1.22, pantalon: 1.06 }[bas] || 1, c = nu ? peau : B, q = (fem ? 1.03 : 1) * w;
    // pied : à plat quand la cheville est basse, sinon il suit la jambe
    const dx = a[0] - g[0], dy = a[1] - g[1], n = Math.hypot(dx, dy) || 1, lev = Math.max(0, Math.min(1, (a[1] - 11.5) / 13)), ta = marche && a[0] > 22 ? .32 : 0, an = ta - lev * 1.05, co = Math.cos(an), si = Math.sin(an), R = (x, y) => [a[0] + x * co - y * si, a[1] + x * si + y * co];
    const bo = l.shoes === 'bottes', sa = l.shoes === 'sabots', ch = l.shoes === 'chaussons' || l.shoes === 'grimpe', fo = l.shoes === 'foulees' || l.shoes === 'ailees';
    if (l.shoes === 'ailees') for (const q of [0, 1, 2]) ap(courbe([R(-5, 1 - q * 3.4), R(-15 + q * 2, 11 - q * 5), R(-23 + q * 4, 13 - q * 6), R(-16 + q * 2, 3 - q * 4), R(-5, -3 - q * 2)], true, .8), TONS.papier);
    ap(courbe([R(-6.5, 4), R(-7.6, -5), R(-7, -11), R(4, -11), R(sa ? 21 : 19, -11), R(sa ? 23 : 20.5, sa ? -4 : -7.5), R(13, ch ? -5.5 : -3.5), R(6, 2), R(5, 5)], true, .55), S);
    if (fo) { tr(poly([R(-7, -10.6), R(19.5, -10.6)], false), ROUGE, 4); tr(poly([R(3, 1), R(9, -4)], false), sur(S), 1.3); } else if (l.shoes === 'grimpe') { ap(courbe([R(11, -4), R(20, -8), R(22.5, -12.5), R(12, -11.5)], true, .5), ROUGE, { s: ENCRE }); } else if (!ch) tr(poly([R(-7, -11.3), R(19, -11.3)], false), ENCRE, 2);
    ap(membre([[h[0], h[1] - 1, 19 * q * gr], [...entre(h, g, .4), 18 * q * gr], [...g, 13 * q * gr], [...entre(g, a, .35), 13.4 * q * (bas === 'bouffant' ? 1.1 : gr)], [...entre(g, a, .97), (nu || bas === 'collant' ? 8 : bas === 'bouffant' ? 8.5 : 11.5) * w]], .9), c);
    if (bas === 'short') ap(membre([[h[0], h[1] - 1, 20 * q], [...entre(h, g, .45), 20 * q], [...entre(h, g, .92), 18.5 * q]], .6), B);
    if (bas === 'cuissard') { ap(membre([[h[0], h[1] - 1, 18 * q], [...entre(h, g, .5), 16.4 * q], [...entre(h, g, 1.06), 13.6 * q]], .6), B); tr(courbe([entre(h, g, .1), entre(h, g, .55), entre(h, g, .98)], false, 1), ROUGE, 3.2); }
    if (bo) ap(membre([[...entre(g, a, .42), 15 * w], [...entre(g, a, .7), 13.5 * w], [a[0], a[1] - 2, 13 * w]], .7), S);
    if (bas === 'jambieres') { ap(membre([[...entre(g, a, -.12), 12 * w], [...entre(g, a, .2), 15.5 * w], [...entre(g, a, .85), 11 * w]], .8), tone('craie')); tr(poly([entre(g, a, .3), entre(g, a, .7)], false)); }
  };
  bras(eL, cL, pL); jambe(hL, gL, aL);
  if (l.bois) { ap(membre([[...entre(gR, aR, .05), 10], [...entre(gR, aR, .5), 7], [aR[0] + 1, 0, 5]], .4), tone('craie')); ap(membre([[hR[0], hR[1], 20], [...entre(hR, gR, .5), 18], [...entre(hR, gR, 1.04), 14]], .6), B); } else jambe(hR, gR, aR);

  // buste : poitrine, taille et hanches suivent la silhouette choisie
  const bx = [hR[0], hR[1] - 4], ax = [cou[0] - bx[0], cou[1] - bx[1]], an = Math.hypot(...ax), ux = [ax[0] / an, ax[1] / an], Q = (x, t) => [bx[0] + ax[0] * t + ux[1] * x, bx[1] + ax[1] * t - ux[0] * x], po = fem ? 12.5 : hom ? 12.5 : 11.5, ta = fem ? 8 : hom ? 10.5 : 9.5, ha = fem ? 12.5 : 11;
  const buste = (e = 0) => [Q(-3, .99), Q(-9 * W - e, .88), Q(-12.5 * W - e, .66), Q(-(fem ? 8.5 : 10) * W - e, .36), Q(-(fem ? 14 : 12) * W - e, .02), Q(-3, -.06), Q(ha * W + e, .02), Q(ta * W + e, .36), Q(po * W + e, fem ? .62 : .7), Q(9 * W + e, .88), Q(4, .99)];
  const gx = [Math.max(gL[0], gR[0]), Math.min(gL[0], gR[0])], jup = (y, ev, d) => [[gx[0] + 9 + ev, y + 1], [(gx[0] + gx[1]) / 2, y - 2], [gx[1] - 12 - ev - (marche ? 7 : 0), y + d]];
  if (bas === 'jupe') ap(courbe([Q(-12 * W, .1), Q(ha * W, .1), [gx[0] + 12, 74], ...jup(42, 3, 2), [gx[1] - 14, 74]], true, .5), B);
  if (long || mi) { const y = long ? (haut === 'habit' ? 58 : 47) : 72, b = buste(haut === 'tunique' ? 1 : 1.5); if (haut === 'habit') ap(courbe([Q(-12 * W, .3), Q(2, .25), [gx[1] - 2, y + 6], [gx[1] - 20 - (marche ? 10 : 0), y], [gx[1] - 16, 82]], true, .5), T); else ap(courbe([b[0], b[1], b[2], b[3], [Math.min(b[4][0], gx[1] - 7), b[4][1] - 8], ...jup(y, long ? 3 : 1, 3).reverse(), [Math.max(b[6][0], gx[0] + 5), b[6][1] - 8], b[7], b[8], b[9], b[10]], true, .62), haut === 'tablier' ? T : T); }
  if (!long && !mi || haut === 'habit') ap(courbe(buste(haut === 'pull' || haut === 'capuche' ? 1.5 : .5), true, .8), haut === 'plastron' ? tone('craie') : T);
  if (haut === 'mariniere') for (let i = 1; i < 9; i++) { const t = .04 + i * .1; tr(courbe([Q(-(11 + (t > .5 ? 1 : -.5)) * W, t), Q(0, t - .02), Q((ta + 1) * W, t)], false, 1), sur(T), 2.2); }
  if (haut === 'manteau') { tr(courbe([Q(5 * W, .9), Q(6 * W, .5), Q(7 * W, .1), [gx[0] + 1, 52]], false, 1), sur(T), 1.1); tr(courbe([Q(-12 * W, .34), Q(0, .3), Q(10 * W, .34)], false, 1), sur(T), 1.1); }
  if (haut === 'tunique') { tr(courbe([Q(-10 * W, .34), Q(0, .3), Q(10 * W, .34)], false, 1), sur(T), 2.6); }
  if (haut === 'tablier') { ap(courbe([Q(8 * W, .74), Q(ta * W + 2.5, .36), [gx[0] + 11, 74], [gx[0] - 7, 62], Q(0, .05), Q(1, .7)], true, .5), tone(clair(T) ? 'fusain' : 'craie')); }
  if (haut === 'habit') { tr(courbe([Q(3 * W, .92), Q(7 * W, .5), Q(4 * W, .05)], false, 1), sur(T), 1.1); for (const t of [.72, .55, .38]) out.push(`<circle cx="${f1(Q(8.5 * W, t)[0])}" cy="${f1(-Q(8.5 * W, t)[1])}" r="1.1" fill="${sur(T)}"/>`); }
  if (haut === 'plastron') { tr(courbe([Q(-11 * W, .36), Q(0, .32), Q(ta * W, .36)], false, 1)); tr(courbe([Q(2, .9), Q(5 * W, .6), Q(3 * W, .36)], false, 1)); }
  if (haut === 'capuche') ap(courbe([[cou[0] - 1, cou[1] + 2], [cou[0] - 12, cou[1] - 2], [cou[0] - 14, cou[1] - 11], [cou[0] - 4, cou[1] - 11]], true, 1), T);
  if (D === 'sac' || D === 'cartable') tr(courbe([Q(-5 * W, .95), Q(5 * W, .78), Q(1, .48), Q(-11 * W, .42)], false, 1), sur(haut === 'plastron' ? TONS.craie : T), 2.4);
  if (D === 'corde') { for (const q of [0, 2.6, 5.2]) tr(courbe([Q(-3 * W - q, .96), Q(9 * W, .62 - q * .01), Q(3 * W, .2), Q(-10 * W - q, .3)], false, 1), lum(T) > .5 ? ENCRE : TONS.craie, 1.9); }
  if (D === 'sacoche') { tr(courbe([Q(5 * W, .92), Q(2, .6), Q(-8 * W, .1)], false, 1), sur(T), 2.2); ap(courbe([Q(-17 * W, .14), Q(-3 * W, .16), Q(-1, -.22), Q(-17 * W, -.24)], true, .4), tone('craie')); tr(poly([Q(-16 * W, -.02), Q(-2, 0)], false)); }
  if (D === 'pof') { ap(courbe([Q(-16 * W, .2), Q(-3 * W, .22), Q(-2 * W, -.06), Q(-15 * W, -.1)], true, .7), tone('fusain')); ap(courbe([Q(-17 * W, .2), Q(-9 * W, .3), Q(-2 * W, .22), Q(-9 * W, .15)], true, .9), TONS.papier); tr(poly([Q(-13 * W, .04), Q(-5 * W, .05)], false), ROUGE, 2.2); }
  if (D === 'marteau') { const a = Q(-4, .1), b = Q(-17, 1.1); tr(poly([a, b], false), ENCRE, 5.4); tr(poly([a, b], false), TONS.craie, 3); ap(poly([[b[0] - 11, b[1] - 1], [b[0] + 9, b[1] + 5], [b[0] + 5, b[1] + 15], [b[0] - 14, b[1] + 9]]), tone('noir')); }
  bras(eR, cR, pR); if (haut === 'plastron') ap(courbe([[eR[0] - 9, eR[1] - 3], [eR[0] - 7, eR[1] + 7], [eR[0] + 5, eR[1] + 8], [eR[0] + 10, eR[1] - 1], [eR[0] + 1, eR[1] - 6]], true, .9), tone('craie'));

  // tête
  const z = l.tete || 1.06, H = (x, y) => [tete[0] + x * z, tete[1] + y * z], jou = lum(peau) > .5 ? ENCRE : PAPIER, he = l.hair, cha = l.head;
  ap(membre([[cou[0] - 2, cou[1] - 9, 11.5 * (hom ? 1.08 : .96)], [tete[0] - 3.5, tete[1] - 4, 10.5 * (hom ? 1.06 : .96)]], .4), peau);
  const derr = { long: [[-2, 13], [-11, 7], [-13, -4], [-14, -20], [-12, -33], [-3, -31], [-3, -8]], queue: [[-7, 9], [-14, 9], [-19, 1], [-20, -13], [-16, -22], [-13, -10], [-9, 0]], tresses: [[-7, 4], [-12, 0], [-13, -12], [-15, -26], [-12, -31], [-9, -26], [-8, -12], [-5, -3]] }[he]; if (derr) ap(courbe(derr.map(p => H(...p)), true, .9), chev);
  const co = clair(peau) ? 1.5 : .9; ap(courbe([H(-4, 14), H(-9.3, 8), H(-9.6, 0), H(-6.5, -7), H(-.5, -7), H(4.8, -10), H(8, -9.6), H(9.3, -7.6), H(8.9, -5.7), H(9.9, -4.4), H(9.4, -2.9), H(9.7, -1.7), H(12.2, -.3), H(11.2, 1.7), H(9.3, 4.5), H(9.5, 8), H(7, 13), H(2, 15.3)], true, .62), peau, { s: clair(peau) ? ENCRE : PAPIER, w: co });
  tr(courbe([H(5, 2.5), H(6.8, 3.1), H(8.2, 2.5)], false, 1), jou, 1.7); out.push(`<circle cx="${f1(H(7.1, 1.5)[0])}" cy="${f1(-H(7.1, 1.5)[1])}" r="1.25" fill="${jou}"/>`); tr(courbe([H(4.4, 5.9), H(6.6, 6.8), H(8.7, 5.9)], false, 1), jou, 1.5); tr(courbe([H(7.1, -4.6), H(9.3, -4.4)], false), jou, 1.1);
  if (l.ride) tr(courbe([H(6.6, -1.2), H(5.6, -3), H(6.2, -5.4)], false, 1), jou, .9);
  // barbe
  const ba = { courte: [[-1.5, 0], [1, -5], [3.5, -3.2], [9.1, -5.7], [9.6, -7.8], [8.2, -10.4], [4.6, -10.8], [-.8, -7.6], [-2.6, -4]], pleine: [[-1.5, 1], [1.2, -3.6], [4, -2.4], [9.4, -2.5], [9.3, -5.2], [10.6, -9], [9, -16], [3, -17.5], [-1.5, -9.5], [-2.8, -4]], moustache: [[5.2, -3.9], [7.6, -1.7], [10.6, -2.6], [9.4, -4.2]] }[l.beard]; if (ba) ap(courbe(ba.map(p => H(...p)), true, .8), chev, { w: .9 });
  const oreille = () => { ap(courbe([H(-3.1, 3), H(-1, 3.6), H(.2, 1.2), H(-1.1, -2.4), H(-2.8, -1.4)], true, 1), peau, { s: jou === PAPIER ? PAPIER : ENCRE, w: 1 }); };
  const He = {
    rase: [[-9.6, 1], [-10, 8], [-4.5, 14.6], [2, 15.9], [7.6, 13], [9.8, 8.6], [6, 9.6], [2, 7], [-1, 5], [-3, -1], [-6, -4]],
    court: [[-9.4, -3], [-11.2, 5], [-9, 13], [-2, 17.6], [6, 17.2], [11, 13], [10.4, 8.6], [5, 10], [1.6, 6.5], [-.6, 6], [-1.5, 2], [-4, -2], [-6, -5]],
    meche: [[-9.4, -4], [-11.4, 5], [-9, 13.5], [-1, 18.5], [8, 18], [13.5, 11], [12.5, 5.8], [9, 9.5], [3, 9.5], [0, 5.5], [-1.5, 1], [-4, -3], [-6.5, -6]],
    carre: [[-3, 16.8], [-10.5, 12], [-12.8, 2], [-12, -9.5], [-3, -10.6], [1.2, -8.6], [1.5, -1], [2.6, 5.6], [9.6, 7.5], [10.6, 11], [5, 16.8]],
    long: [[-3, 16.8], [-10.5, 11.5], [-12.4, 2], [-12, -10], [-4, -10], [-.6, -5], [0, 3], [3, 8], [9.8, 8.5], [9.6, 12.6], [4, 16.9]],
    queue: [[-9, 0], [-10.6, 7], [-8, 13.4], [-1, 16.8], [6, 16], [10, 11.5], [9.6, 8.6], [4, 9.4], [0, 5.5], [-2, 2], [-5, -3], [-7.5, -4]],
    chignon: [[-9, 0], [-10.6, 7], [-8, 13.4], [-1, 16.8], [6, 16], [10, 11.5], [9.6, 8.6], [4, 9.4], [0, 5.5], [-2, 2], [-5, -3], [-7.5, -4]],
    tresses: [[-9, 0], [-10.6, 7], [-8, 13.4], [-1, 16.8], [6, 16], [10, 11.5], [9.6, 8.6], [4, 9.4], [0, 5.5], [-2, 2], [-5, -3], [-7.5, -4]],
    afro: [[-8, -7], [-15, -2], [-18, 8], [-14, 19], [-4, 25], [7, 24], [14, 17], [14, 10], [9.5, 8.5], [4, 9], [.5, 5], [-1, 0], [-4, -4]],
    boucles: [[-7, -9], [-12, -8], [-15, -2], [-13, 3], [-16, 9], [-11, 13], [-9, 19], [-2, 18], [2, 22], [8, 18.5], [13, 17], [12, 11], [13.5, 7.5], [8, 8], [5, 10], [1.5, 6], [0, 1], [-2, -3], [-2, -8]]
  }[he];
  if (he === 'chignon') ap(courbe([[-6, 15], [-13, 17], [-16, 12], [-13, 6], [-7, 8]].map(p => H(...p)), true, 1), chev); if (he === 'voile') { ap(courbe([[3, 16.5], [-6, 16], [-12.5, 8], [-13, -5], [-15, -20], [-3, -24], [8, -19], [4.5, -11], [3, -6], [3.5, 3], [6.5, 9], [10, 11.5]].map(p => H(...p)), true, .8), T === TONS.noir ? TONS.craie : TONS.noir); } else { if (he !== 'carre' && he !== 'long') oreille(); if (He) { ap(courbe(He.map(p => H(...p)), true, .8), chev, he === 'rase' ? { w: .5 } : {}); if (!['carre', 'long'].includes(he)) oreille(); } }
  // ce qu'on porte sur la tête
  const dur = (L, c, t = .5) => ap(courbe(L.map(p => H(...p)), true, t), tone(c));
  if (cha === 'bonnet') { dur([[-11, 7], [-11, 14], [-5, 20], [3, 20.5], [9.5, 15.5], [11, 8.5], [0, 7]], 'fusain', .8); tr(courbe([H(-11, 9.6), H(0, 9.9), H(10.8, 11)], false, 1), PAPIER, 1.1); }
  if (cha === 'chapeau') { dur([[-8.5, 11], [-8, 21], [-2, 23.5], [7, 22], [8.5, 11.5]], 'noir', .6); dur([[-17, 8.8], [-8, 12.4], [8, 12.6], [18, 9.4], [8, 9.6], [-6, 9.2]], 'noir', .7); }
  if (cha === 'haut') { dur([[-8.5, 12], [-10, 33], [9.5, 34], [8.6, 12]], 'noir', .15); dur([[-15, 11], [-8, 13.4], [9, 13.6], [15.5, 11.5], [8, 10.4], [-7, 10]], 'noir', .7); tr(courbe([H(-8.8, 16.5), H(0, 17.3), H(8.8, 17)], false, 1), PAPIER, 1.5); }
  if (cha === 'casquette') { dur([[-10.5, 8], [-11, 14], [-4, 19], [5, 18.6], [10, 13.6], [18, 9.6], [18, 8], [9, 8.8]], 'fusain', .7); }
  if (cha === 'bandeau') ap(membre([[...H(-10.6, 6.4), 4], [...H(0, 9.4), 4.2], [...H(10, 8.4), 4]], 1), TONS.papier);
  if (cha === 'lunettes') { out.push(`<circle cx="${f1(H(6.4, 2.3)[0])}" cy="${f1(-H(6.4, 2.3)[1])}" r="${f1(3.5 * z)}" fill="none" stroke="${jou}" stroke-width="1.5"/>`); tr(poly([H(2.8, 2.8), H(-2.4, 3)], false), jou, 1.3); }
  if (cha === 'couronne') dur([[-9.8, 9], [-11.6, 20], [-6, 15], [-3, 22], [1, 15.6], [5.6, 22], [7.4, 15], [12.4, 19], [10, 9.6]], 'craie', .05);
  if (cha === 'capuchon') dur([[11, 12], [7, 18.5], [-3, 20], [-12, 15], [-15, 2], [-14, -11], [-4, -14], [3, -10], [2.6, 0], [4, 8]], l.topT || 'noir', .8);
  if (cha === 'plumet') { dur([[-10, 9], [-9, 17], [8, 17.5], [10, 9.5]], 'craie', .4); tr(courbe([H(-10, 11), H(0, 12), H(10, 11.5)], false, 1), ENCRE, 2); dur([[-2, 17], [-8, 29], [-17, 32], [-11, 24], [-8, 17]], 'noir', .9); }
  if (cha === 'heaume') { dur([[-11, -7], [-12.5, 8], [-6, 18], [4, 19], [11.5, 12], [12.5, 1], [10, -9], [0, -11]], 'craie', .6); tr(poly([H(1, 3.4), H(12.4, 3.4)], false), ENCRE, 2.6); tr(poly([H(5, -2), H(5, -7)], false), ENCRE, 1.2); tr(poly([H(8, -2), H(8, -6)], false), ENCRE, 1.2); }
  // écharpe : le tour de cou
  if (l.echarpe !== 0) { const c = [cou[0] + .5, cou[1] - 1]; out.push(`<path d="${courbe([[c[0] - 9.5, c[1] - 1], [c[0] - 7, c[1] + 4.6], [c[0] + 1, c[1] + 5], [c[0] + 9, c[1] + 2.2], [c[0] + 11, c[1] - 2.4], [c[0] + 5, c[1] - 7], [c[0] - 5, c[1] - 7]], true, .9)}" fill="${ROUGE}"/>`); tr(courbe([[c[0] - 8, c[1] - 3], [c[0] + 1, c[1] - 2], [c[0] + 9.5, c[1] + .2]], false, 1), ENCRE, .9); tr(courbe([[c[0] - 6.5, c[1] + 1.4], [c[0] + 1, c[1] + 1.6], [c[0] + 7, c[1] + 3]], false, 1), ENCRE, .7); }
  if (l.hands === 'poids') { const x = pR[0] + 3, y = pR[1] - 7; out.push(`<path d="${courbe([[x - 5, y - 6], [x - 5.5, y + 2], [x, y + 5], [x + 5.5, y + 2], [x + 5, y - 6]], false, .9)}" fill="none" stroke="${ENCRE}" stroke-width="3"/>`); ap(courbe([[x - 9, y - 11], [x - 7, y - 4], [x, y - 2.5], [x + 7, y - 4], [x + 9, y - 11], [x + 7, y - 19], [x - 7, y - 19]], true, .9), TONS.noir); tr(poly([[x - 4, y - 11], [x + 4, y - 11]], false), ROUGE, 2.6); }
  if (l.main === 'couteau') tr(poly([[pR[0] + 6, pR[1] + 2], [pR[0] + 22, pR[1] + 12]], false), ENCRE, 2.6); if (l.main === 'dossier') { ap(poly([[pR[0] - 4, pR[1] + 10], [pR[0] + 12, pR[1] + 13], [pR[0] + 16, pR[1] - 10], [pR[0], pR[1] - 13]]), TONS.papier); tr(poly([[pR[0] + 1, pR[1] + 5], [pR[0] + 11, pR[1] + 7]], false)); tr(poly([[pR[0] + 2, pR[1]], [pR[0] + 12, pR[1] + 2]], false)); }
  return out.join('');
}
// Un dessin complet. cadrage : [x, y, largeur, hauteur] en centimètres
export const CADRES = { plein: [-62, 4, 124, 200], buste: [-32, 98, 72, 100], tete: [-22, 142, 62, 50], marche: [-108, -3, 176, 206], head: [-24, 140, 60, 60], top: [-40, 84, 80, 80], bottom: [-42, 14, 84, 84], shoes: [-34, -3, 66, 50], hands: [-20, 70, 44, 42], back: [-60, 74, 92, 92] };
export const svg = (l, o = {}) => { const [x, y, w, h] = typeof o.vue === 'string' ? CADRES[o.vue] : o.vue || CADRES.plein; return `<svg class="perso ${o.cl || ''}" viewBox="${x} ${-(y + h)} ${w} ${h}" ${o.titre ? `role="img" aria-label="${o.titre}"` : 'aria-hidden="true"'}>${o.sol ? `<path d="M${x} 1.500H${x + w}" stroke="${ENCRE}" stroke-width="2.500"/>` : ''}<g transform="scale(${(o.miroir ? -1 : 1) * (o.e || 1)} ${o.e || 1})">${figure(l, o)}</g></svg>`; };

// Les autres : le même dessin, d'autres réglages
const PN = { echarpe: 0, build: 'athletique', topT: 'noir', bottomT: 'noir', shoeT: 'noir', hands: '', back: '', head: '', beard: '' };
export const GENS = {
  olympe: { ...PN, genre: 'femme', e: .74, tete: 1.34, skin: 3, hair: 'tresses', hairT: 0, top: 'tunique', topT: 'fusain', bottom: 'collant', shoes: 'bottes', back: 'cartable' },
  parmentier: { ...PN, genre: 'homme', build: 'massif', skin: 1, hair: 'rase', hairT: 2, beard: 'moustache', top: 'tablier', bottom: 'pantalon', shoes: 'sabots', ride: 1 },
  boucicaut: { ...PN, genre: 'femme', build: 'elance', skin: 0, hair: 'chignon', hairT: 2, head: 'chapeau', top: 'manteau', bottom: 'jupe', shoes: 'bottes', main: 'dossier', ride: 1 },
  rambuteau: { ...PN, genre: 'homme', build: 'massif', carrure: 1.4, e: 1.24, tete: .96, skin: 2, hair: 'rase', hairT: 0, beard: 'pleine', top: 'maillot', topT: 'fusain', bottom: 'bouffant', shoes: 'bottes' },
  massena: { ...PN, genre: 'femme', build: 'elance', skin: 4, hair: 'queue', hairT: 0, top: 'maillot', bottom: 'collant', shoes: 'chaussons', back: 'corde', hands: 'bandes', main: 'couteau' },
  murat: { ...PN, genre: 'homme', skin: 1, hair: 'meche', hairT: 1, beard: 'moustache', head: 'plumet', top: 'habit', topT: 'fusain', bottom: 'collant', bottomT: 'craie', shoes: 'bottes' },
  daumesnil: { ...PN, genre: 'homme', build: 'massif', skin: 1, hair: 'boucles', hairT: 2, beard: 'pleine', head: 'bonnet', top: 'manteau', bottom: 'pantalon', shoes: 'bottes', bois: 1, ride: 1 },
  kleber: { ...PN, genre: 'femme', carrure: 1.12, e: 1.08, skin: 2, hair: 'court', hairT: 4, top: 'plastron', bottom: 'jambieres', shoes: 'bottes', hands: 'gants', back: 'cape', ride: 1 },
  tolbiac: { ...PN, genre: 'femme', skin: 2, hair: 'chignon', hairT: 4, top: 'pull', topT: 'gris', bottom: 'jupe', shoes: 'chaussons', back: 'corde', ride: 1 },
  bonnenouvelle: { ...PN, genre: 'femme', build: 'massif', skin: 4, hair: 'boucles', hairT: 0, top: 'tablier', topT: 'fusain', bottom: 'jupe', shoes: 'sabots' },
  lachaise: { ...PN, genre: 'homme', build: 'elance', skin: 1, hair: 'long', hairT: 2, beard: 'courte', top: 'tablier', topT: 'gris', bottom: 'pantalon', shoes: 'bottes', ride: 1 },
  reaumur: { ...PN, genre: 'homme', skin: 1, hair: 'rase', hairT: 4, head: 'lunettes', top: 'habit', topT: 'craie', bottom: 'pantalon', shoes: 'souliers', ride: 1 },
  garde: { ...PN, genre: 'homme', skin: 1, hair: 'court', hairT: 0, head: 'heaume', top: 'plastron', bottom: 'jambieres', shoes: 'bottes' },
  vieux: { ...PN, genre: 'homme', build: 'elance', skin: 1, hair: 'court', hairT: 4, beard: 'courte', top: 'pull', topT: 'gris', bottom: 'pantalon', shoes: 'sabots', ride: 1 },
  vieille: { ...PN, genre: 'femme', skin: 3, hair: 'chignon', hairT: 4, top: 'pull', topT: 'craie', bottom: 'jupe', shoes: 'chaussons', ride: 1 },
  homme: { ...PN, genre: 'homme', skin: 4, hair: 'court', hairT: 0, beard: 'courte', top: 'manteau', topT: 'gris', bottom: 'pantalon', shoes: 'bottes' },
  femme: { ...PN, genre: 'femme', skin: 1, hair: 'long', hairT: 1, top: 'tunique', topT: 'craie', bottom: 'pantalon', shoes: 'bottes' }
};
