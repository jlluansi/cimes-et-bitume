// Sculpture : des formes décrites par des distances, fondues entre elles, puis transformées en maillage lisse.
import * as THREE from './three.module.min.js';

export const mixn = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const sph = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
export const ell = (x, y, z, cx, cy, cz, a, b, c) => { const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, k = Math.sqrt(X * X + Y * Y + Z * Z), q = Math.sqrt(X * X / (a * a) + Y * Y / (b * b) + Z * Z / (c * c)); return q < 1e-6 ? -Math.min(a, b, c) : k * (k - 1) / q; };
// Cône arrondi de A (rayon ra) à B (rayon rb)
export const cap = (x, y, z, a, b, ra, rb = ra) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); };
export const along = (x, y, z, a, b) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; return ((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz); };
export const box = (x, y, z, cx, cy, cz, a, b, c, r) => { const X = Math.abs(x - cx) - a + r, Y = Math.abs(y - cy) - b + r, Z = Math.abs(z - cz) - c + r; return Math.hypot(Math.max(X, 0), Math.max(Y, 0), Math.max(Z, 0)) + Math.min(Math.max(X, Y, Z), 0) - r; };
export const tor = (x, y, z, cx, cy, cz, R, r, sx = 1, sz = 1) => { const q = Math.hypot((x - cx) / sx, (z - cz) / sz) - R; return Math.hypot(q, y - cy) - r; };

// Bruit de valeur lissé
const H = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
export function noise(x, y, z = 0) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); return mixn(mixn(mixn(H(X, Y, Z), H(X + 1, Y, Z), u), mixn(H(X, Y + 1, Z), H(X + 1, Y + 1, Z), u), v), mixn(mixn(H(X, Y, Z + 1), H(X + 1, Y, Z + 1), u), mixn(H(X, Y + 1, Z + 1), H(X + 1, Y + 1, Z + 1), u), v), w); }
export const fbm = (x, y, z = 0, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 11.3; y = y * 2.03 + 7.1; z = z * 2.03 + 3.7; a *= .5; } return s; };

// Filets de surface : un sommet par cellule traversée, normales tirées du champ. all = champ complet pour l'ombre d'occlusion.
export function sculpt(f, b, h, { mask, all, ao = .09 } = {}) {
  const nx = Math.ceil((b[3] - b[0]) / h) + 1, ny = Math.ceil((b[4] - b[1]) / h) + 1, nz = Math.ceil((b[5] - b[2]) / h) + 1, D = new Float32Array(nx * ny * nz), B = 4, lim = h * B * 2;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = f(b[0] + (i + 1.5) * h, b[1] + (j + 1.5) * h, b[2] + (k + 1.5) * h), far = Math.abs(d) > lim;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let e = j; e < Math.min(j + B, ny); e++) for (let a = i; a < Math.min(i + B, nx); a++) D[a + nx * (e + ny * c)] = far ? d : f(b[0] + a * h, b[1] + e * h, b[2] + c * h);
  }
  const id = new Int32Array(D.length).fill(-1), P = [], I = [], sx = 1, sy = nx, sz = nx * ny, v = new Float64Array(8), O = [0, sx, sy, sx + sy, sz, sz + sx, sz + sy, sz + sx + sy], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + nx * (j + ny * k); let m = 0; for (let c = 0; c < 8; c++) { v[c] = D[q + O[c]]; if (v[c] < 0) m |= 1 << c; }
    if (!m || m === 255) continue;
    let X = 0, Y = 0, Z = 0, n = 0; for (const [s, t] of E) { const A = v[s], C = v[t]; if (A < 0 === C < 0) continue; const u = A / (A - C); X += (s & 1) + u * ((t & 1) - (s & 1)); Y += (s >> 1 & 1) + u * ((t >> 1 & 1) - (s >> 1 & 1)); Z += (s >> 2) + u * ((t >> 2) - (s >> 2)); n++; }
    id[q] = P.length / 3; P.push(b[0] + (i + X / n) * h, b[1] + (j + Y / n) * h, b[2] + (k + Z / n) * h);
    const flip = v[0] < 0, quad = (a, c, d, e) => { if (a < 0 || c < 0 || d < 0 || e < 0) return; flip ? I.push(a, c, d, a, d, e) : I.push(a, d, c, a, e, d); };
    if (v[0] < 0 !== v[1] < 0 && j && k) quad(id[q], id[q - sy], id[q - sy - sz], id[q - sz]);
    if (v[0] < 0 !== v[2] < 0 && i && k) quad(id[q], id[q - sz], id[q - sz - sx], id[q - sx]);
    if (v[0] < 0 !== v[4] < 0 && i && j) quad(id[q], id[q - sx], id[q - sx - sy], id[q - sy]);
  }
  const N = new Float32Array(P.length), M = new Float32Array(P.length / 3), A = new Float32Array(P.length / 3), e = h * .6;
  for (let i = 0; i < P.length; i += 3) {
    let x = P[i], y = P[i + 1], z = P[i + 2], a = f(x + e, y, z) - f(x - e, y, z), c = f(x, y + e, z) - f(x, y - e, z), d = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, c, d) || 1;
    a /= l; c /= l; d /= l; N[i] = a; N[i + 1] = c; N[i + 2] = d;
    const s = f(x, y, z); if (Math.abs(s) < h) { x = P[i] -= a * s; y = P[i + 1] -= c * s; z = P[i + 2] -= d * s; }
    if (mask) M[i / 3] = mask(x, y, z);
    if (all) { let o = 0, w = 1; for (let t = 1; t <= 3; t++) { const r = ao * t / 3; o += w * Math.max(0, r - all(x + a * r, y + c * r, z + d * r)) / r; w *= .7; } A[i / 3] = clamp(1 - o * .5); } else A[i / 3] = 1;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aMask', new THREE.BufferAttribute(M, 1)); g.setAttribute('aAO', new THREE.BufferAttribute(A, 1)); g.setIndex(I); return g;
}

// Matière mate : deux teintes séparées par un masque net, occlusion, liseré de lumière, grain, peau translucide, marques.
const NOISE = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.03)*.25+vn(p*4.1)*.125+.0625;}
float vor(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=g+vec3(h3(i+g),h3(i+g+7.3),h3(i+g+3.1))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`;
export const GLSL_NOISE = NOISE;
export function matiere({ color, color2 = color, rough = .85, metal = 0, grain = 'mat', rim = .35, marks = null, emissive = 0, life = 1, cloth = 0 }) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: metal });
  const u = { c1: { value: new THREE.Color(color) }, c2: { value: new THREE.Color(color2) }, uRim: { value: rim }, uRimC: { value: new THREE.Color('#dfe8ee') }, uEm: { value: emissive }, uT: { value: 0 }, uLife: { value: life }, uCloth: { value: cloth }, ...(marks || {}) };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uLife,uCloth;attribute float aMask;attribute float aAO;varying float vM;varying float vA;varying vec3 vO;varying vec3 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aMask;vA=aAO;vO=position;vOn=normal;float br=sin(uT*1.7)*uLife;transformed+=normal*br*.0045*exp(-pow((position.y-1.28)*5.,2.))*step(.9,position.y);transformed.y+=br*.0035*smoothstep(.9,1.45,position.y);transformed.x+=sin(uT*.6)*uLife*.007*smoothstep(.1,1.7,position.y);if(uCloth>0.){float q=smoothstep(1.35,.3,position.y);transformed.z-=uCloth*q*(.05+.045*sin(position.y*5.+uT*1.9+position.x*4.));transformed.x+=uCloth*q*.025*sin(uT*1.3+position.y*3.);}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vM;varying float vA;varying vec3 vO;varying vec3 vOn;uniform vec3 c1,c2,uRimC;uniform float uRim,uEm,uT;${marks ? 'uniform vec3 uHL,uHR,uNk;uniform float mStone,mChalk,mWind,mMist,mScar;' : ''}${NOISE}`)
      .replace('#include <color_fragment>', `float fw=fwidth(vM)+1e-5;float mk=smoothstep(-fw,fw,vM);diffuseColor.rgb=mix(c1,c2,mk);float em=0.;vec3 emC=c2;float rg=0.;
      ${grain === 'tissu' ? 'vec3 q=vO*420.;float wv=sin(q.x+q.z)*sin(q.y);diffuseColor.rgb*=.965+.05*wv*smoothstep(.5,.0,fwidth(q.y));diffuseColor.rgb*=.9+.2*fb(vO*9.);' : ''}
      ${grain === 'peau' ? 'diffuseColor.rgb*=.96+.08*fb(vO*60.);' : ''}
      ${grain === 'cheveu' ? 'float st=vn(vec3(vO.x*210.,vO.y*24.,vO.z*210.));diffuseColor.rgb*=.72+.5*st;' : ''}
      ${grain === 'feuille' ? 'diffuseColor.rgb*=.62+.72*fb(vO*5.);' : ''}
      ${grain === 'pierre' ? 'float cr=vor(vO*6.+fb(vO*5.));diffuseColor.rgb*=.72+.5*fb(vO*14.);diffuseColor.rgb*=mix(.45,1.,smoothstep(.0,.07,cr));' : ''}
      ${marks ? `float dh=min(distance(vO,uHL),distance(vO,uHR));float ch=mChalk*smoothstep(.34,.06,dh+.1*fb(vO*26.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.87,.85)*(.8+.4*vn(vO*130.)),ch);
      float dr=distance(vO,uHR);float zs=mStone*smoothstep(.62,.3,dr+.12*fb(vO*14.));float v1=vor(vO*34.);vec3 stc=vec3(.33,.34,.35)*(.75+.5*fb(vO*50.));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.12,.11,.11),stc,smoothstep(.02,.1,v1)),zs);rg=max(ch,zs);
      float dl=distance(vO,uHL);float wb=smoothstep(.62,.5,dl)*smoothstep(.1,.16,dl);float wl=abs(sin(dl*52.+atan(vO.z-uHL.z,vO.x-uHL.x)*1.+fb(vO*9.)*3.));float wi=mWind*wb*smoothstep(.16,.06,wl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.36,.38),wi*.9);em+=wi*.0;
      float dn=distance(vO,uNk);float vein=smoothstep(.07,.0,abs(vn(vO*vec3(38.,20.,38.)+fb(vO*16.)*2.)-.5));float mi=mMist*vein*smoothstep(.34,.08,dn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.2,.42),mi*.85);` : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,1.,rg);')
      .replace('#include <opaque_fragment>', `float nv=saturate(dot(normal,normalize(vViewPosition)));float aoo=mix(.34,1.,vA);outgoingLight*=aoo;
      ${grain === 'peau' ? 'outgoingLight+=diffuseColor.rgb*vec3(.5,.14,.07)*pow(1.-nv,2.)*.35*vA;' : ''}
      outgoingLight+=uRimC*diffuseColor.rgb*uRim*pow(1.-nv,3.2)*(.55+.45*vOn.y)*vA*2.2;outgoingLight+=emC*(em+uEm*mk);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => grain + !!marks; return m;
}
