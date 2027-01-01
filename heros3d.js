// Le héros : un corps sculpté, puis des vêtements, des cheveux et des objets posés dessus.
import * as THREE from './three.module.min.js';
import { sculpt, matiere, smin, smax, sph, ell, cap, along, box, tor, noise, fbm, mixn, clamp } from './sculpt.js';

export const PAL = {
  skin: ['#f1d6c2', '#e3bb9c', '#cf9f7a', '#b27f59', '#8f5f40', '#6d452d', '#4c2f20', '#33201a'],
  hair: ['#1d1a1c', '#33251f', '#57392a', '#7d5436', '#a67c4b', '#cbb07c', '#9a9a98', '#d9d8d2', '#7c3b2e', '#8a5a3a', '#7a5560', '#3f6663', '#44566f', '#54486a'],
  eyes: ['#4a3526', '#7a5a30', '#4f6b4a', '#4b6d85', '#666e74', '#96773a', '#7a3b3b', '#3f7672', '#665a86'],
  cloth: ['#23262b', '#d8d5cc', '#7d8286', '#9c5743', '#73393a', '#a8894f', '#5c6f54', '#4d7370', '#4a6079', '#36415a', '#5d5470', '#96707a', '#6b5644']
};
const V = (x, y, z) => [x, y, z], HY = 1.655, HZ = .012;
const BUILD = { elance: { S: .165, W: .118, H: .118, m: 0 }, athletique: { S: .186, W: .13, H: .124, m: .45 }, massif: { S: .207, W: .156, H: .14, m: .95 }, courbes: { S: .162, W: .112, H: .148, m: .12, c: 1 } };

function corps(k, mus, pose) {
  const B = BUILD[k.build] || BUILD.athletique, m = Math.min(1.35, B.m + mus), S = B.S + mus * .03, W = B.W + mus * .008, Hp = B.H, c = B.c ? 1 : 0;
  const J = pose === 'garde' ? { sL: V(-S, 1.41, .01), eL: V(-S - .1, 1.2, .1), hL: V(-S + .02, 1.3, .3), sR: V(S, 1.41, -.01), eR: V(S + .1, 1.18, .03), hR: V(S - .03, 1.27, .22), pL: V(-.085, .9, .02), kL: V(-.15, .5, .14), aL: V(-.17, .09, .08), pR: V(.085, .9, -.02), kR: V(.16, .5, .0), aR: V(.2, .09, -.17) }
    : { sL: V(-S, 1.415, 0), eL: V(-S - .062, 1.15, -.035), hL: V(-S - .05, .915, .055), sR: V(S, 1.415, 0), eR: V(S + .085, 1.165, -.05), hR: V(S + .045, .93, .07), pL: V(-Hp * .66, .91, 0), kL: V(-Hp * .66 - .016, .5, .02), aL: V(-Hp * .66 - .028, .09, -.02), pR: V(Hp * .66, .91, 0), kR: V(Hp * .66 + .03, .5, .045), aR: V(Hp * .66 + .062, .09, .0) };
  const torse = (x, y, z, vet = 0) => {
    let d = ell(x, y, z, 0, 1.29, -.005, S * .8 + .012, .2, .102 + .018 * m);
    d = smin(d, ell(x, y, z, 0, 1.08, .0, W, .15, .086 + .01 * m), .1);
    d = smin(d, ell(x, y, z, 0, .95, -.006, Hp + .012, .115, .1), .08);
    d = smin(d, ell(Math.abs(x), y, z, .07, .9, -.055, .072, .085, .07 + .012 * c), .05);
    d = smin(d, ell(Math.abs(x), y, z, S * .44, 1.325, .05 + .012 * m + .014 * c - vet * .006, S * .46, .078 - .01 * c, .044 + .014 * m + .016 * c), .05 + vet * .05);
    d = smin(d, cap(Math.abs(x), y, z, V(.03, 1.5, -.02), V(S * .92, 1.43, -.008), .042 + .014 * m, .044 + .01 * m), .05);
    d = smin(d, cap(x, y, z, V(0, 1.44, -.014), V(0, 1.58, .004), .054 + .009 * m, .05 + .004 * m), .035);
    return d;
  };
  const bras = (x, y, z, s, e, h) => { let d = sph(x, y, z, s[0], s[1], s[2], .056 + .018 * m); d = smin(d, cap(x, y, z, s, e, .044 + .013 * m, .036 + .006 * m), .03);
    d = smin(d, ell(x, y, z, mixn(s[0], e[0], .55), mixn(s[1], e[1], .55), mixn(s[2], e[2], .55) + .01, .034 + .016 * m, .085, .037 + .019 * m), .025);
    d = smin(d, cap(x, y, z, e, V(mixn(e[0], h[0], .9), mixn(e[1], h[1], .9), mixn(e[2], h[2], .9)), .039 + .009 * m, .025 + .002 * m), .025); return d; };
  const main = (x, y, z, e, h, s) => { const fx = (h[0] - e[0]), fy = (h[1] - e[1]), fz = (h[2] - e[2]), l = Math.hypot(fx, fy, fz), a = fx / l, b = fy / l, c2 = fz / l, P = t => V(h[0] + a * t, h[1] + b * t, h[2] + c2 * t);
    if (Math.hypot(x - h[0] - a * .04, y - h[1] - b * .04, z - h[2] - c2 * .04) > .16) return Math.hypot(x - h[0] - a * .04, y - h[1] - b * .04, z - h[2] - c2 * .04) - .12;
    let d = cap(x, y, z, P(-.005), P(.045), .026, .031); d = smin(d, cap(x, y, z + .012, P(.0), P(.04), .024, .026), .02);
    for (let i = 0; i < 4; i++) { const o = -.027 + i * .018, k1 = P(.06), t1 = P(.098 - Math.abs(i - 1.3) * .007); d = smin(d, cap(x, y, z, V(k1[0], k1[1], k1[2] + o), V(t1[0] - s * .012, t1[1], t1[2] + o * .9), .0112, .0095), .008); d = smin(d, cap(x, y, z, V(t1[0] - s * .012, t1[1], t1[2] + o * .9), V(t1[0] - s * .034, t1[1] - .008, t1[2] + o * .8), .0095, .008), .006); }
    const q = P(.012), r = P(.05); return smin(d, cap(x, y, z, V(q[0], q[1], q[2] + .026), V(r[0] - s * .018, r[1], r[2] + .046), .013, .0095), .012); };
  const jambe = (x, y, z, p, kn, a) => { let d = cap(x, y, z, p, kn, .082 + .01 * m + .008 * c, .052 + .004 * m); d = smin(d, sph(x, y, z, kn[0], kn[1], kn[2] + .006, .05), .03); d = smin(d, cap(x, y, z, kn, a, .047, .034), .03); return smin(d, ell(x, y, z, mixn(kn[0], a[0], .32), mixn(kn[1], a[1], .32), mixn(kn[2], a[2], .32) - .022, .043 + .008 * m, .1, .044 + .008 * m), .025); };
  const jambes = (x, y, z) => x < 0 ? jambe(x, y, z, J.pL, J.kL, J.aL) : jambe(x, y, z, J.pR, J.kR, J.aR);
  const lesBras = (x, y, z) => x < 0 ? bras(x, y, z, J.sL, J.eL, J.hL) : bras(x, y, z, J.sR, J.eR, J.hR);
  const mains = (x, y, z) => x < 0 ? main(x, y, z, J.eL, J.hL, -1) : main(x, y, z, J.eR, J.hR, 1);
  const peau = (x, y, z) => { let d = y > .78 ? smin(torse(x, y, z), lesBras(x, y, z), .035) : 9; if (y < 1.02) d = smin(d, jambes(x, y, z), .04); if (y > .7 && y < 1.5) d = smin(d, mains(x, y, z), .015); return d; };
  return { J, S, W, Hp, m, c, torse, lesBras, mains, jambes, peau };
}

function tete(k) {
  const e = { sourire: [.004, .004, 1], determine: [-.012, 0, .84], malice: [-.006, .005, .86], rire: [.006, .007, .78] }[k.expr] || [0, 0, 1];
  const o = { vif: 1, percant: .74, doux: 1.16, calme: .68 }[k.eye] || 1, tilt = { percant: .007, doux: -.002, calme: -.001 }[k.eye] || .002;
  const f = (X, Y, Z) => {
    const x = Math.abs(X), y = Y - HY, z = Z - HZ;
    if (x * x + y * y + z * z > .052) return Math.hypot(x, y, z) - .2;
    let d = ell(x, y, z, 0, .03, -.014, .083, .104, .1);
    d = smin(d, ell(x, y, z, 0, -.04, .022, .062, .078, .066), .05);
    d = smin(d, sph(x, y, z, .0, -.1, .058, .02), .04); d = smin(d, sph(x, y, z, k.build === 'massif' ? .049 : k.build === 'athletique' ? .045 : .039, -.064, .014, .019), .045);
    d = smin(d, sph(x, y, z, .043, -.02, .052, .023), .036);
    d = smin(d, cap(x, y, z, V(.012, .038, .078), V(.056, .036, .062), .012, .009), .022);
    d = smax(d, -ell(x, y, z, .034, .008, .101, .025, .017, .022), .016);
    d = smin(d, cap(x, y, z, V(0, .018, .083), V(0, -.022, .1), .0075, .0108), .015); d = smin(d, sph(x, y, z, .0105, -.026, .09, .0078), .009);
    const ly = .008 + (x - .034) * (tilt / .02), lid = Math.hypot(x - .0345, y - .007, z - .0695) - .0222, op = Math.abs(y - ly) - (.0098 * o) * Math.sqrt(Math.max(0, 1 - ((x - .0345) / .0225) ** 2));
    d = smin(d, lid, .007); d = smax(d, -Math.max(op, .07 - z), .0026);
    const my = -.0575 + e[1] * (x / .024) ** 2; d = smin(d, ell(x, y, z, 0, my + .0055, .083, .022, .0062, .0105), .006); d = smin(d, ell(x, y, z, 0, my - .0065, .081, .018, .0068, .0105), .006);
    d = smax(d, -cap(x, y, z, V(0, my, .0965), V(.0235, my + .0015, .083), .0024, .0016), .003);
    let r = ell(x, y, z, .088, -.004, -.012, .0125, .031, .019); r = smax(r, -ell(x, y, z, .099, .002, -.005, .0085, .02, .011), .005); d = smin(d, r, .008);
    return d;
  };
  const sourcil = (X, Y, Z) => { const x = Math.abs(X), y = Y - HY, z = Z - HZ, a = X > 0 && k.expr === 'malice' ? .01 : 0; return smin(cap(x, y, z, V(.014, .0395 + e[0] * .8, .0885), V(.036, .0455 + a * .6 + e[0] * .1, .0845), .0042, .0048), cap(x, y, z, V(.036, .0455 + a * .6 + e[0] * .1, .0845), V(.06, .038 + a * .4, .0655), .0046, .0022), .006); };
  return { f, sourcil, lips: (X, Y, Z) => { const y = Y - HY, x = Math.abs(X), z = Z - HZ; return .0095 - Math.hypot(Math.max(0, x - .016), (y + .058) * 1.1) - (z < .06 ? 1 : 0); } };
}

// Coiffures en coordonnées de tête
const L = (x, y, z, l, k0 = .02) => { let d = 9; for (const q of l) d = smin(d, cap(x, y, z, q[0], q[1], q[2], q[3]), k0); return d; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function coiffe(id) {
  const calotte = (x, y, z, t = 0) => smax(smax(ell(x, y, z, 0, .034, -.018, .092 + t, .113 + t, .111 + t), -ell(x, y, z, 0, -.04, .135, .077, .118, .1), .012), -(y + .05 + (z + .05) * .2), .02);
  const str = (x, y, z, a = .0035) => a * Math.sin(Math.atan2(z + .02, x) * 34 + y * 30);
  const sp = [], r = rnd(11);
  switch (id) {
    case 'epis': for (let i = 0; i < 26; i++) { const a = i * 2.4, h = 1 - i / 26 * .95, q = Math.sqrt(1 - h * h), X = Math.cos(a) * q, Z = Math.sin(a) * q; if (Z > .72 && h < .5) continue; const l = .055 + r() * .04; sp.push([V(X * .066, .045 + h * .07, Z * .078 - .018), V(X * (.1 + l * .6), .06 + h * .1 + l * .55, Z * (.1 + l * .5) - .03), .034, .004]); } sp.push([V(-.03, .11, .06), V(-.052, .058, .112), .024, .004], [V(.01, .115, .065), V(.0, .062, .118), .024, .004], [V(.045, .1, .055), V(.06, .052, .098), .022, .004]); return (x, y, z) => smin(calotte(x, y, z), L(x, y, z, sp, .016), .02);
    case 'court': return (x, y, z) => smin(calotte(x, y, z, -.001), ell(x, y, z, .006, .112, .035, .066, .032, .06), .03) - str(x, y, z, .0016);
    case 'meche': sp.push([V(-.05, .12, .02), V(.05, .135, .045), .04, .034], [V(.03, .135, .05), V(.082, .07, .088), .034, .012], [V(.0, .13, .06), V(.055, .06, .11), .03, .006], [V(-.04, .11, -.05), V(.05, .12, -.05), .04, .034]); return (x, y, z) => smin(calotte(x, y, z, -.006), L(x, y, z, sp, .03) - str(x, y, z, .002), .012);
    case 'carre': return (x, y, z) => { let d = ell(x, y, z, 0, -.008, -.016, .11, .157, .116); d = smax(d, -ell(x, y, z, 0, -.085, .1, .07, .165, .098), .014); d = smax(d, -(y + .118), .012); return smax(smin(d, calotte(x, y, z), .02), -ell(x, y, z, 0, -.11, .02, .07, .1, .07), .01) - str(x, y, z, .0022); };
    case 'longs': for (let i = 0; i < 13; i++) { const a = Math.PI * (1 + i / 12), X = Math.cos(a), Z = Math.sin(a); sp.push([V(X * .088, .02, Z * .085 - .01), V(X * .104, -.14, Z * .09 - .035), .036, .034], [V(X * .104, -.14, Z * .09 - .035), V(X * .13 + .004 * Math.sin(i), -.36 - .03 * Math.sin(i * 2.1), Z * .065 - .085), .034, .012]); } sp.push([V(-.03, .12, .05), V(-.088, .01, .062), .024, .014], [V(.03, .12, .05), V(.088, .01, .062), .024, .014]); return (x, y, z) => smin(calotte(x, y, z), L(x, y, z, sp, .022), .025) - str(x, y, z, .002);
    case 'queue': sp.push([V(0, .085, -.11), V(0, .11, -.165), .026, .034], [V(0, .11, -.165), V(.012, .02, -.215), .036, .046], [V(.012, .02, -.215), V(.022, -.17, -.2), .046, .036], [V(.022, -.17, -.2), V(.05, -.32, -.17), .036, .006]); return (x, y, z) => smin(calotte(x, y, z), L(x, y, z, sp, .03), .012) - str(x, y, z, .002);
    case 'tresses': for (let i = 0; i < 15; i++) { const a = Math.PI * (.92 + i / 14 * 1.16), X = Math.cos(a), Z = Math.sin(a); sp.push([V(X * .09, .0, Z * .09 - .015), V(X * .122, -.16, Z * .1 - .03), .0155, .0155], [V(X * .122, -.16, Z * .1 - .03), V(X * .135, -.33 + .04 * Math.abs(X), Z * .08 - .06), .0155, .01]); } return (x, y, z) => { const c = calotte(x, y, z) + .0026 * Math.cos(x * 210) * (y > .02 ? 1 : 0); return Math.min(c, L(x, y, z, sp, .004) + .0028 * Math.sin(y * 260 + Math.atan2(z, x) * 2)); };
    case 'afro': return (x, y, z) => smax(Math.hypot(x, (y - .062) * 1.02, z + .022) - .163 - .012 * (noise(x * 46, y * 46, z * 46) - .5), -ell(x, y, z, 0, -.07, .14, .078, .135, .12), .02);
    case 'chignon': return (x, y, z) => smin(calotte(x, y, z), ell(x, y, z, 0, .14, -.075, .048, .043, .046), .012) - str(x, y, z, .0018);
    case 'boucles': for (let i = 0; i < 52; i++) { const a = i * 2.4, h = 1 - i / 52 * 1.3, q = Math.sqrt(Math.max(0, 1 - h * h)), X = Math.cos(a) * q, Z = Math.sin(a) * q; if (Z > .55 && h < .28) continue; if (Z > .2 && h < -.02) continue; const c = V(X * .1, .035 + h * .108, Z * .112 - .016); sp.push([c, V(c[0] + .004, c[1] + .002, c[2]), .022 + r() * .01, .024]); } return (x, y, z) => smin(calotte(x, y, z), L(x, y, z, sp, .007), .01);
    case 'rase': return (x, y, z) => calotte(x, y, z, -.0075);
    case 'voile': return (x, y, z) => { let d = ell(x, y, z, 0, .012, -.016, .104, .135, .122); d = smin(d, cap(x, y, z, V(0, -.1, -.01), V(0, -.2, .005), .088, .118), .05); d = smax(d, -ell(x, y, z, 0, -.012, .12, .067, .096, .1), .008); return d + .003 * Math.sin((y * 1.2 + x * .5 + z * .6) * 62) * clamp((-.04 - y) * 20); };
  }
  return calotte;
}

export const SLOTS = ['build', 'skin', 'hair', 'hairColor', 'eye', 'eyeColor', 'expr', 'beard', 'top', 'topColor', 'bottom', 'bottomColor', 'shoes', 'shoeColor', 'head', 'hands', 'back', 'accent'];
const cache = new Map();
const geo = (key, make) => { let g = cache.get(key); if (!g) { g = make(); cache.set(key, g); if (cache.size > 90) { const o = cache.keys().next().value; cache.get(o)?.dispose?.(); cache.delete(o); } } return g; };

// look : apparence ; o.mus : 0 à .35, selon la Force ; o.marks : marques des choix, 0 à 1 ; o.pose ; o.q : finesse
export function heros(k, o = {}) {
  const mus = Math.round((o.mus || 0) * 20) / 20, pose = o.pose || 'idle', q = o.q || 1, mk = o.marks || {}, G = new THREE.Group(), C = corps(k, mus, pose), { J, S, W, Hp, m } = C, T = tete(k), bk = [k.build, mus, pose, q].join();
  const Gt = new THREE.Group(), HS = 1.1; Gt.scale.setScalar(HS); Gt.position.set(0, 1.55 * (1 - HS), 0); G.add(Gt);
  const ajoute = (P, g, mat) => { const a = new THREE.Mesh(g, mat); a.castShadow = a.receiveShadow = true; P.add(a); return a; }, add = (g, mat) => ajoute(G, g, mat), addT = (g, mat) => ajoute(Gt, g, mat);
  const marks = { uHL: { value: new THREE.Vector3(...J.hL) }, uHR: { value: new THREE.Vector3(...J.hR) }, uNk: { value: new THREE.Vector3(-.035, HY - .07, .05) }, mStone: { value: mk.stone || 0 }, mChalk: { value: mk.chalk || 0 }, mWind: { value: mk.wind || 0 }, mMist: { value: mk.mist || 0 }, mScar: { value: mk.scar || 0 } };
  const top = k.top, bot = k.bottom, ac = k.accent, slv = { debardeur: 0, tee: 1, tunique: 1, plastron: 1 }[top] ?? 2;
  const cheveux = coiffe(k.hair), hw = (x, y, z) => cheveux(x, y - HY, z - HZ);

  // --- vêtements
  const pt = (a, b, t) => V(mixn(a[0], b[0], t), mixn(a[1], b[1], t), mixn(a[2], b[2], t)), loose = { sweat: .024, veste: .022, manteau: .026, tunique: .018, tee: .013, debardeur: .0075, plastron: .012 }[top] || .013;
  const hem = { manteau: .54, tunique: .76, sweat: .9, veste: .9 }[top] ?? .915;
  const pli = (x, y, z) => .0055 * (loose / .018) * (noise(x * 16 + y * 5, y * 11, z * 16) - .5) * 2;
  const manche = (x, y, z) => { const R = x > 0, s = R ? J.sR : J.sL, e = R ? J.eR : J.eL, h = R ? J.hR : J.hL, a = .058 + .02 * m + loose * .55;
    if (slv === 0) return 9; if (slv === 1) { const f = pt(s, e, .62); return smax(cap(x, y, z, s, e, a, .05 + .016 * m + loose * .9), along(x, y, z, s, f) * .16 - .16, .012); }
    let d = smin(cap(x, y, z, s, e, a, .046 + .012 * m + loose * .75), cap(x, y, z, e, h, .046 + .012 * m + loose * .75, .034 + loose * .6), .03); d = smax(d, along(x, y, z, e, h) * .24 - .218, .008); return smin(d, cap(x, y, z, pt(e, h, .86), pt(e, h, .93), .035, .034), .006); };
  const haut = (x, y, z) => { let d = C.torse(x, y, z, 1) - loose - .011 * clamp((1.06 - y) * 9); if (top === 'manteau' || top === 'tunique') { const t = clamp((1.04 - y) / .5), a = Hp + .04 + t * (top === 'manteau' ? .12 : .06), b = .128 + t * (top === 'manteau' ? .07 : .03); d = smin(d, smax((Math.hypot(x / a, (z + .008) / b) - 1) * b * .86 + .006 * Math.sin(Math.atan2(z, x) * 9) * t, y - 1.06, .03), .04); }
    d = smin(d, manche(x, y, z), .03) + pli(x, y, z); d = smax(d, hem - y, .012);
    const g = top === 'debardeur' ? ell(x, y, z, 0, 1.53, .05, .085, .13, .13) : top === 'tunique' ? cap(x, y, z, V(0, 1.56, .06), V(0, 1.38, .15), .068, .02) : sph(x, y, z, 0, 1.54, .028, .078); d = smax(d, -g, .008);
    if (top === 'debardeur') d = smax(d, -cap(Math.abs(x), y, z, V(S + .035, 1.47, 0), V(S + .035, 1.3, 0), .07, .062), .01);
    if (top === 'sweat') { const c = tor(x, y, z, 0, 1.475, -.018, .088, .03, 1.06, 1.04); d = smin(d, c, .016); d = smin(d, smax(ell(x, y, z, 0, 1.44, -.1, .11, .1, .062), -ell(x, y, z, 0, 1.53, -.075, .062, .07, .05), .012), .02); d = smin(d, smax(C.torse(x, y, z, 1) - loose - .008, box(x, y, z, 0, 1.03, .13, .095, .055, .1, .02), .006), .006); }
    if (top === 'veste') { d = smin(d, smax(cap(x, y, z, V(0, 1.46, -.012), V(0, 1.535, .004), .082, .074), -cap(x, y, z, V(0, 1.44, .006), V(0, 1.6, .016), .064, .066), .006), .01); }
    if (top === 'manteau') { d = smax(d, -box(x, y, z, 0, .75, .2, .012 + clamp(.96 - y) * .3, .22, .135, .01), .014); d = smin(d, smax(tor(x, y, z, 0, 1.5, -.014, .094, .024, 1.1, 1.05), z - .1, .01), .014); }
    return d; };
  const acc = (x, y, z) => { const e = along(x, y, z, x > 0 ? J.eR : J.eL, x > 0 ? J.hR : J.hL), man = Math.min((e - .84) * .28, (1.06 - e) * .28, Math.abs(x) - S - .01);
    switch (top) { case 'tee': return Math.min(.011, .016 - Math.abs(y - 1.235 - x * .22)) - (Math.abs(x) > S - .012 ? .05 : 0); case 'debardeur': return .012 - Math.abs(y - 1.06); case 'sweat': return Math.max(hem + .035 - y, man); case 'veste': return Math.max(.0075 - Math.abs(x) - (z < 0 ? 1 : 0), 1.335 < y && z > -.3 ? .011 - Math.abs(y - 1.345) : -.01, man);
      case 'tunique': return Math.max(.03 - Math.abs(y - 1.0), hem + .02 - y, z > 0 ? .012 - Math.abs(cap(x, y, z, V(0, 1.56, .06), V(0, 1.38, .15), .068, .02) - .01) : -.01); case 'manteau': return Math.max(hem + .022 - y, .014 - Math.abs(y - .99), man, Math.min(y - 1.475, .125 - Math.abs(x))); } return -1; };
  const courte = bot === 'short', ample = { baggy: .034, jogger: .02, short: .026, legging: .005, jambieres: .006 }[bot] ?? .018;
  const bas = (x, y, z) => { const amp = .005 + (ample - .005) * clamp((.94 - y) * 7); let d = C.jambes(x, y, z) - amp; if (bot === 'baggy' && y < .55) d = smin(d, cap(x, y, z, x < 0 ? pt(J.kL, J.aL, .2) : pt(J.kR, J.aR, .2), x < 0 ? pt(J.kL, J.aL, .8) : pt(J.kR, J.aR, .8), .07, .066), .04);
    d = smin(d, smax(y > .7 ? C.torse(x, y, z, 1) - amp : 9, y - .985, .01), .03); d += .006 * (ample / .02) * (noise(x * 15, y * 13, z * 15 + 4) - .5) * 2 + (ample > .015 ? .003 * Math.sin(y * 70 + x * 20) * clamp(1 - Math.abs(y - .2) * 6) : 0); return smax(d, (courte ? .56 : .125) - y, .01); };
  const accB = (x, y, z) => { const cx = x < 0 ? mixn(J.pL[0], J.kL[0], clamp((.9 - y) / .4)) : mixn(J.pR[0], J.kR[0], clamp((.9 - y) / .4)), s = Math.sign(x); return bot === 'jogger' ? Math.max(.155 - y, .0085 - Math.abs(z + .004) - ((x - cx) * s < .03 ? 1 : 0)) : bot === 'baggy' ? .16 - y : bot === 'short' ? .58 - y : bot === 'legging' ? .008 - Math.abs(z - .01 - (y - .5) * .08) - ((x - cx) * s < .02 ? 1 : 0) : -1; };
  const pied = (x, y, z, s) => { const A = s < 0 ? J.aL : J.aR, X = (x - A[0]) * s, Z = z - A[2], t = k.shoes, toe = V(.012, .038, .135); let d = smin(cap(X, y, Z, V(0, .052, -.028), toe, .048, .038), cap(X, y, Z, V(0, .06, -.008), V(0, t === 'montantes' ? .165 : t === 'bandes' ? .18 : .1, -.006), .044, .047), .04); d = smax(d, .012 - y, .006); if (t !== 'chaussons' && t !== 'bandes') d = smin(d, smax(cap(X, .02, Z, V(0, .02, -.034), V(.012, .02, .138), .053, .046), Math.abs(y - .018) - (t === 'montantes' ? .02 : .018), .008), .005); else d = smin(d, cap(X, y, Z, V(.004, .03, .09), V(.014, .026, .155), .032, .018), .03);
    if (t === 'bandes') d += .0028 * Math.sin((y * 1.1 + Z * .5) * 190); d = smax(d, -sph(X, y, Z, 0, t === 'montantes' ? .215 : t === 'bandes' ? .23 : .15, -.006, .04), .006); return d; };
  const pieds = (x, y, z) => x < 0 ? pied(x, y, z, -1) : pied(x, y, z, 1);
  const tout = (x, y, z) => { let d = y < .9 ? Math.min(C.peau(x, y, z), 9) : C.peau(x, y, z); if (y > 1.1) d = Math.min(d, T.f(x, y, z), hw(x, y, z)); if (y > hem - .06 && y < 1.66) d = Math.min(d, haut(x, y, z)); if (y < 1.05) d = Math.min(d, bas(x, y, z)); if (y < .25) d = Math.min(d, pieds(x, y, z)); return d; };
  const X = S + .24, wk = [bk, top, bot, k.shoes, k.hair].join();

  add(geo('peau' + wk, () => sculpt(C.peau, [-X, .06, -.2, X, 1.6, .42], .0115 / q, { all: tout })), matiere({ color: k.skin, grain: 'peau', rough: .62, rim: .3, marks }));
  const lipC = '#' + new THREE.Color(k.skin).lerp(new THREE.Color('#8a3f3c'), .32).getHexString();
  addT(geo('tete' + [k.build, k.eye, k.expr, k.hair, q].join(), () => sculpt(T.f, [-.12, HY - .17, -.13, .12, HY + .15, .14], .0046 / q, { all: (x, y, z) => Math.min(T.f(x, y, z), hw(x, y, z), cap(x, y, z, V(0, 1.44, -.014), V(0, 1.58, .004), .06, .055)), mask: T.lips, ao: .05 })), matiere({ color: k.skin, color2: lipC, grain: 'peau', rough: .55, rim: .3, marks }));
  const hairD = '#' + new THREE.Color(k.hairColor).multiplyScalar(.75).getHexString();
  addT(geo('sourcil' + k.expr + k.eye, () => sculpt(T.sourcil, [-.075, HY + .02, .05, .075, HY + .07, .12], .0026)), matiere({ color: k.hair === 'voile' ? '#2a211d' : hairD, grain: 'cheveu', rough: .9 }));
  for (const s of [-1, 1]) { const M = new THREE.MeshPhysicalMaterial({ roughness: .18, clearcoat: 1, clearcoatRoughness: .05 }), ic = new THREE.Color(k.eyeColor).lerp(new THREE.Color('#8f7cc4'), s < 0 ? (mk.mist || 0) * .8 : 0); M.onBeforeCompile = h => { h.uniforms.ic = { value: ic }; h.uniforms.gl = { value: s < 0 ? (mk.mist || 0) : 0 }; h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 ic;uniform float gl;').replace('#include <color_fragment>', `vec3 e=normalize(vO);float r=length(e.xy-vec2(${(-s * .05).toFixed(2)},.02));float an=atan(e.y,e.x);vec3 iris=ic*ic*(.7+1.2*smoothstep(.15,.45,r)+.16*sin(an*22.));iris*=.35+1.1*smoothstep(.35,-.4,e.y);diffuseColor.rgb=mix(mix(vec3(.008),iris,smoothstep(.22,.26,r)),mix(vec3(.02),vec3(.6,.57,.54),smoothstep(.52,.6,r)),smoothstep(.47,.52,r));diffuseColor.rgb*=mix(1.,.06,smoothstep(.2,.42,e.y));`).replace('#include <opaque_fragment>', `outgoingLight+=ic*gl*.5*smoothstep(.5,.2,r);outgoingLight+=vec3(.3)*smoothstep(.11,.06,length(e.xy-vec2(${(-s * .05 - .15).toFixed(2)},.17)));\n#include <opaque_fragment>`); }; M.customProgramCacheKey = () => 'oeil' + s; const g = addT(geo('oeil', () => new THREE.SphereGeometry(.0205, 32, 24)), M); g.position.set(s * .0345, HY + .007, HZ + .0685); g.castShadow = false; }
  if (mk.scar > 0) addT(geo('cic' + k.build + k.eye + k.expr, () => sculpt((x, y, z) => smax(Math.abs(T.f(x, y, z)) - .0016, Math.min(cap(x, y, 0, V(.047, HY + .066, 0), V(.029, HY - .05, 0), .002, .0016), cap(x, y, 0, V(.033, HY - .03, 0), V(.045, HY - .026, 0), .0014)), .0015), [.0, HY - .07, .02, .075, HY + .09, .13], .0026)), matiere({ color: '#' + new THREE.Color(k.skin).lerp(new THREE.Color('#f0c9bd'), .55).getHexString(), rough: .4 }));

  if (k.hair === 'rase') addT(geo('h' + k.hair, () => sculpt(hw, [-.13, HY - .1, -.15, .13, HY + .17, .11], .005)), matiere({ color: '#' + new THREE.Color(k.hairColor).lerp(new THREE.Color(k.skin), .45).getHexString(), rough: .95 }));
  else { const long = ['longs', 'queue', 'tresses', 'voile'].includes(k.hair), w = k.hair === 'afro' ? .2 : k.hair === 'epis' ? .2 : .165; addT(geo('h' + k.hair + q, () => sculpt(hw, [-w, HY - (long ? .44 : .18), -.28, w, HY + .25, .16], (long ? .0074 : .0062) / q, { all: (x, y, z) => Math.min(T.f(x, y, z), hw(x, y, z), C.torse(x, y, z)), mask: (x, y, z) => .017 - Math.hypot(x + .052 + (z - .05) * .15, 0) - (z < -.02 ? 1 : 0), ao: .05 })), matiere({ color: k.hairColor, color2: mk.white > 0 && k.hair !== 'voile' ? '#dcdad2' : k.hairColor, grain: k.hair === 'voile' ? 'tissu' : 'cheveu', rough: k.hair === 'voile' ? .9 : .6, rim: .5 })); }
  if (k.beard) { const b = k.beard, r = (x, y, z) => { const Y = y - HY, Z = z - HZ, a = Math.abs(x), th = b === 'courte' ? .0035 : b === 'moustache' ? .0085 : .011 + .006 * noise(x * 90, y * 60, z * 90) + clamp((-.09 - Y) * .25); let d = T.f(x, y, z) - th; const mo = ell(a, Y, Z, 0, -.0425, .1, .032 - .0, .0085, .03), jaw = Math.max(Y + .034 - (a - .03) * .9, -Z - .0 - .004), bouche = -ell(a, Y, Z, 0, -.0575, .1, .024, .0115, .04); if (b === 'moustache') return smax(d, mo, .005); if (b === 'bouc') return smax(d, smin(mo + .002, ell(a, Y, Z, 0, -.095, .075, .024, .036, .05), .008), .005); return smax(smax(d, smin(jaw, mo, .01), .01), bouche, .004); }; addT(geo('b' + b + k.expr + k.eye + k.build, () => sculpt(r, [-.11, HY - .18, -.03, .11, HY + .02, .15], .0046)), matiere({ color: hairD, grain: 'cheveu', rough: .9 })); }

  add(geo('haut' + wk, () => sculpt(haut, [-X, hem - .03, -.21, X, 1.62, .42], .0105 / q, { all: tout, mask: acc })), matiere({ color: k.topColor, color2: ac, grain: 'tissu', rough: .92 }));
  add(geo('bas' + wk, () => sculpt(bas, [-.34, .1, -.28, .34, 1.02, .25], .0115 / q, { all: tout, mask: accB })), matiere({ color: k.bottomColor, color2: bot === 'baggy' ? '#' + new THREE.Color(k.bottomColor).multiplyScalar(.6).getHexString() : ac, grain: 'tissu', rough: .94 }));
  add(geo('pieds' + bk + k.shoes, () => sculpt(pieds, [-.36, 0, -.28, .36, .24, .27], .0078 / q, { all: tout, mask: (x, y) => k.shoes === 'chaussons' ? .03 - y : k.shoes === 'bandes' ? .014 - y : .034 - y })), matiere({ color: k.shoes === 'bandes' ? '#b9ab93' : k.shoeColor, color2: k.shoes === 'chaussons' ? '#2c2b2b' : '#cfccc4', rough: .8 }));
  if (top === 'plastron') add(geo('plas' + bk, () => sculpt((x, y, z) => smin(smax(smax(Math.abs(C.torse(x, y, z) - .03) - .0095, 1.1 - y + Math.abs(x) * .6, .01), y - 1.44 + Math.abs(Math.abs(x) - .1) * .2, .01), smax(Math.abs(ell(Math.abs(x), y, z, S + .005, 1.42, 0, .088 + .015 * m, .075, .09)) - .0095, 1.375 - y, .008), .004), [-X, 1.05, -.2, X, 1.55, .25], .0085, { mask: (x, y) => .012 - Math.abs(x) * (y < 1.4 ? 1 : 9) })), matiere({ color: '#8d9092', color2: ac, rough: .42, metal: .75, rim: .5 }));
  if (bot === 'jambieres') add(geo('jamb' + bk, () => sculpt((x, y, z) => { const a = x < 0 ? J.kL : J.kR; return smin(smax(smax(Math.abs(C.jambes(x, y, z) - .02) - .0085, Math.abs(y - .31) - .15, .01), a[2] - .035 - z, .01), ell(x, y, z, a[0], a[1], a[2] + .05, .045, .055, .022), .012); }, [-.3, .12, -.1, .3, .6, .22], .0085, { mask: (x, y) => y - .44 })), matiere({ color: '#8d9092', color2: ac, rough: .42, metal: .75 }));

  // --- objets
  const sk2 = '#3b332c', P = (f, b, h, mat, x) => add(geo(x + bk, () => sculpt(f, b, h)), mat);
  if (k.head === 'bandeau') addT(geo('bandeau' + k.hair, () => sculpt((x, y, z) => { const Y = y - HY - (z - HZ) * -.1; let d = smax(ell(x, y - HY, z - HZ, 0, .03, -.014, .0975, .125, .1175), Math.abs(Y - .062) - .0135, .004); return smin(d, smin(cap(x, y - HY, z - HZ, V(.02, .07, -.125), V(.06, -.04, -.17), .01, .014), cap(x, y - HY, z - HZ, V(.01, .07, -.125), V(.0, -.08, -.165), .01, .014), .006), .006); }, [-.12, HY - .12, -.2, .12, HY + .1, .12], .006)), matiere({ color: ac, grain: 'tissu' }));
  if (k.head === 'casquette') addT(geo('casq', () => sculpt((x, y, z) => { const Y = y - HY, Z = z - HZ; let d = smax(ell(x, Y, Z, 0, .035, -.014, .1, .118, .118), .062 - Y + Z * .05, .006); return smin(d, smax(ell(x, Y, Z, 0, .062, .105, .078, .05, .095), Math.abs(Y - .068 + Z * .12 + x * x * 1.8) - .0045, .004), .006); }, [-.13, HY + .0, -.16, .13, HY + .18, .22], .0062, { mask: (x, y, z) => z - HZ - .104 })), matiere({ color: ac, color2: '#' + new THREE.Color(ac).multiplyScalar(.7).getHexString(), grain: 'tissu' }));
  if (k.head === 'casque') addT(geo('casque', () => sculpt((x, y, z) => { const Y = y - HY, Z = z - HZ, a = Math.abs(x); return smin(smax(Math.hypot(Math.hypot(x, (Y - .01) * .86) - .119, Z + .012) - .0085, -Y, .004), smin(cap(a, Y, Z, V(.098, -.002, -.012), V(.116, -.002, -.012), .036, .031), box(a, Y, Z, .112, .02, -.012, .012, .03, .012, .008), .01), .006); }, [-.17, HY - .06, -.07, .17, HY + .17, .05], .0058, { mask: x => Math.abs(x) - .122 })), matiere({ color: '#33363a', color2: ac, rough: .45 }));
  if (k.head === 'lunettes') addT(geo('lun', () => sculpt((x, y, z) => { const Y = y - HY, Z = z - HZ, a = Math.abs(x); return Math.min(Math.hypot(Math.hypot(a - .036, Y - .006) - .0265, Z - .096 + a * .12) - .0028, cap(a, Y, Z, V(0, .012, .1), V(.01, .012, .0985), .0026), cap(a, Y, Z, V(.061, .012, .088), V(.096, .01, -.01), .0026)); }, [-.11, HY - .03, -.03, .11, HY + .05, .11], .003)), matiere({ color: '#22252a', rough: .35 }));
  if (k.head === 'couronne') addT(geo('cour', () => sculpt((x, y, z) => { const Y = y - HY - .1, Z = z - HZ + .012, r = Math.hypot(x, Z), a = Math.atan2(Z, x); return smax(Math.abs(r - .094 - Y * .1) - .0045, Math.max(-Y, Y - .02 - .034 * Math.pow(Math.abs(Math.cos(a * 4)), 1.6)), .004) * .8; }, [-.13, HY + .08, -.15, .13, HY + .18, .13], .0048)), matiere({ color: '#a98c4e', rough: .32, metal: .9 }));
  const masque = { masqueO: '#9c5743', masqueY: '#cfd3cf', masqueB: '#6c6558' }[k.head];
  if (masque) addT(geo('mas' + k.head, () => sculpt((x, y, z) => { const a = Math.abs(x), Y = y - HY - .075, Z = z - HZ; let d = smax(Math.abs(ell(x, Y, Z, 0, .0, .0, .085, .1, .125)) - .0062, .045 - Z, .006); d = smax(d, -ell(a, Y, Z, .036, -.01, .115, .021, .0085, .05), .003); if (k.head === 'masqueB') d = smin(d, cap(a, Y, Z, V(.055, .06, .07), V(.11, .14, .04), .016, .003), .012); if (k.head === 'masqueO') d = smin(d, cap(a, Y, Z, V(.07, .01, .07), V(.15, .06, .02), .012, .003), .012); if (k.head === 'masqueY') d = smin(d, cap(a, Y, Z, V(0, .08, .085), V(0, .16, .05), .02, .002), .02); return d; }, [-.17, HY - .05, 0, .17, HY + .26, .16], .0052, { mask: (x, y) => .007 - Math.abs(Math.abs(x) - .036) - (y > HY + .05 ? 1 : 0) })), matiere({ color: masque, color2: '#2a2625', grain: 'pierre', rough: .7 })).rotation.set(0, 0, 0);
  const poignet = (x, y, z) => x < 0 ? [J.eL, J.hL] : [J.eR, J.hR];
  if (k.hands === 'bandes' || k.hands === 'bracelets') add(geo(k.hands + bk, () => sculpt((x, y, z) => { const [e, h] = poignet(x), t = along(x, y, z, e, h); return smax(C.lesBras(x, y, z) - (k.hands === 'bandes' ? .006 + .0022 * Math.sin(t * 90) : .013), Math.abs(t - .83) * .25 - (k.hands === 'bandes' ? .04 : .022), .005); }, [-X, .85, -.15, X, 1.35, .4], .0066)), k.hands === 'bandes' ? matiere({ color: '#c9bfab', grain: 'tissu' }) : matiere({ color: '#a98c4e', metal: .9, rough: .35 }));
  if (k.hands === 'mitaines') add(geo('mit' + bk, () => sculpt((x, y, z) => { const [e, h] = poignet(x), t = along(x, y, z, e, h); return smax(Math.min(C.mains(x, y, z), C.lesBras(x, y, z)) - .006, Math.abs(t - 1.03) * .25 - .05, .004); }, [-X, .78, -.15, X, 1.4, .42], .0064)), matiere({ color: ac, grain: 'tissu' }));
  if (k.back === 'cape') add(geo('cape' + bk, () => sculpt((x, y, z) => { const t = clamp((1.44 - y) / 1.15), w = S + .03 + t * .15, zz = -.115 - loose - t * .1 - .02 * Math.cos(x * (26 - t * 8)) * (.35 + t) + Math.pow(Math.abs(x) / w, 3) * .09; return smin(smax(smax(Math.abs(z - zz) * .75 - .011, Math.abs(x) - w, .012), Math.max(y - 1.47, .24 + .025 * Math.sin(x * 23) - y), .01), smax(Math.abs(C.torse(x, y, z) - loose - .018) - .011, Math.max(1.405 - y, y - 1.5), .008), .012); }, [-.42, .18, -.36, .42, 1.54, .2], .0125)), matiere({ color: ac, grain: 'tissu', cloth: 1, rough: .95 }));
  if (k.back === 'echarpe') add(geo('ech' + bk, () => sculpt((x, y, z) => smin(tor(x, y + .01 * Math.sin(x * 20), z, 0, 1.487, .0, .092, .03, 1.02, 1) + .004 * Math.sin(Math.atan2(z, x) * 14 + y * 80), smin(cap(x, y, z, V(.06, 1.47, -.1), V(.1, 1.18, -.19), .026, .034), cap(x, y, z, V(.02, 1.47, -.11), V(.0, 1.24, -.2), .024, .03), .01), .02), [-.16, 1.12, -.26, .16, 1.55, .15], .0076, { mask: (x, y) => 1.21 - y })), matiere({ color: ac, color2: '#cfcabd', grain: 'tissu', cloth: .5 }));
  if (k.back === 'sac') add(geo('sac' + bk, () => sculpt((x, y, z) => smin(box(x, y, z, 0, 1.22, -.2 - loose, .115, .17, .062, .045), smin(box(x, y, z, 0, 1.13, -.275 - loose, .075, .065, .02, .02), smax(Math.abs(C.torse(x, y, z) - loose - .01) - .006, Math.abs(Math.abs(x) - S * .62) - .017, .004) + (z < -.06 || y > 1.5 || y < 1.12 ? .05 : 0), .01), .012), [-.24, 1.0, -.34, .24, 1.56, .22], .0098, { mask: (x, y, z) => y - 1.335 - (z > -.12 ? 1 : 0) })), matiere({ color: ac, color2: sk2, grain: 'tissu' }));
  if (k.back === 'corde') add(geo('corde' + bk, () => sculpt((x, y, z) => { const t = (x + S * .9) / (S * 1.9), yy = 1.45 - t * .42; return smax(Math.abs(C.torse(x, y, z) - loose - .018) - .0165 + .003 * Math.sin((x - y) * 210), Math.abs(y - yy) * .9 - .03, .01); }, [-.25, .95, -.21, .25, 1.55, .24], .0085)), matiere({ color: ac, grain: 'tissu' }));
  if (k.back === 'baton') P((x, y, z) => smin(cap(x, y, z, V(-.28, .35, -.17), V(.3, 1.78, -.17), .012), smax(ell(x, y, z, .345, 1.9, -.17, .035, .13, .012), 1.76 - y, .004), .012), [-.33, .3, -.22, .42, 2.06, -.12], .008, matiere({ color: '#7d6a55', rough: .6 }), 'baton');
  if (k.back === 'ailes') add(geo('ailes' + bk, () => sculpt((x, y, z) => { const a = Math.abs(x); let d = 9; for (let i = 0; i < 7; i++) { const t = i / 6, an = 1.15 - t * 1.75, l = .62 - t * .2; d = smin(d, smax(ell((a - .07) * Math.cos(an) + (y - 1.33) * Math.sin(an) - l / 2, -(a - .07) * Math.sin(an) + (y - 1.33) * Math.cos(an), z + .17 + a * .12 + i * .004, 0, 0, 0, l / 2, .042, .013), -.02 - a, .01), .01); } return d * .8; }, [-.78, .8, -.34, .78, 2.1, -.08], .014, { mask: (x, y) => Math.hypot(Math.abs(x) - .07, y - 1.33) - .4 })), matiere({ color: '#b9c0c2', color2: '#e4e6e2', rough: .9, rim: .8, cloth: .25 }));
  G.userData.C = C; return G;
}
export const anime = (g, t) => g.traverse(o => { const u = o.material?.userData?.u; if (u) u.uT.value = t; });
