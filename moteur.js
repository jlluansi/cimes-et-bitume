// Le moteur d'image : un seul canevas, déplacé de vue en vue (monde, atelier, arène).
import * as THREE from './three.module.min.js';
import { heros, anime } from './heros3d.js';
import { Monde, trace, heure } from './monde3d.js';
import { studio } from './scene3d.js';
import { Arene } from './boss3d.js';
const suite = (ms = 24) => new Promise(r => setTimeout(r, ms));
export class Moteur {
  constructor() {
    this.ok = false; try { this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.ok = true; } catch { return; }
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.c = this.r.domElement; this.c.className = 'gl'; this.c.setAttribute('aria-hidden', 'true'); this.t0 = performance.now(); this.der = 0; this.doux = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.ro = new ResizeObserver(() => this.taille()); this.pt = new Map(); const c = this.c;
    c.addEventListener('pointerdown', e => { this.pt.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture?.(e.pointerId); this.bouge = 0; });
    c.addEventListener('pointermove', e => { const a = this.pt.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; this.bouge += Math.abs(dx) + Math.abs(dy); if (this.pt.size === 2) { const [p, q] = [...this.pt.values()], d0 = Math.hypot(p[0] - q[0], p[1] - q[1]); this.pt.set(e.pointerId, [e.clientX, e.clientY]); const [u, v] = [...this.pt.values()], d1 = Math.hypot(u[0] - v[0], u[1] - v[1]); if (d0 && d1) this.zoomer(d0 / d1); return; } this.pt.set(e.pointerId, [e.clientX, e.clientY]); if (this.mode === 'monde') { this.M.az -= dx * .006; this.M.el = Math.max(.24, Math.min(1.25, this.M.el + dy * .004)); } if (this.mode === 'atelier') this.rot = (this.rot || 0) + dx * .01; });
    for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, e => this.pt.delete(e.pointerId)); c.addEventListener('wheel', e => { if (this.mode !== 'monde') return; e.preventDefault(); this.zoomer(Math.exp(e.deltaY * .0012)); }, { passive: false });
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.perdu = 1; }); c.addEventListener('webglcontextrestored', () => { this.perdu = 0; });
    const loop = n => { requestAnimationFrame(loop); if (n - this.der < 27) return; if (this.mode && this.pret && !document.hidden) { this.ema = (this.ema || 33) * .92 + Math.min(200, n - this.der) * .08; this.nb = (this.nb || 0) + 1; const pr = this.r.getPixelRatio(); if (this.ema > 46 && this.nb > 24 && pr > .8) { this.nb = 0; this.ema = 33; this.r.setPixelRatio(Math.max(.75, pr - .3)); this.w = 0; this.taille(); } } const dt = Math.min(.1, (n - this.der) / 1000); this.der = n; this.image(dt); }; requestAnimationFrame(loop);
  }
  zoomer(k) { if (this.M) this.M.zoom = Math.max(.35, Math.min(1.9, this.M.zoom * k)); }
  taille() { const p = this.c.parentElement; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (w && h && (w !== this.w || h !== this.h)) { this.w = w; this.h = h; this.r.setSize(w, h, false); } }
  brancher(slot, mode) { if (!this.ok || !slot) { this.mode = null; return; } if (this.c.parentElement !== slot) { this.ro.disconnect(); slot.prepend(this.c); this.ro.observe(slot); } this.c.style.touchAction = mode === 'monde' ? 'none' : mode === 'atelier' ? 'pan-y' : 'auto'; if (mode !== this.mode) { this.mode = mode; if (mode === 'atelier') this.rot = 0; } this.pins = slot.querySelector('.pins'); this.taille(); this.ranger(); }
  ranger() { const g = this.hero; if (!g) return; if (this.mode === 'atelier') { if (!this.S) { this.S = studio(this.r, '#a7abaa'); this.Sc = new THREE.PerspectiveCamera(26, 1, .1, 50); this.Sp = new THREE.Vector3(0, 1.2, 6); this.Sq = new THREE.Vector3(0, .95, 0); this.Sg = new THREE.Group(); this.S.scene.add(this.Sg); } this.Sg.clear(); this.Sg.add(g); } else if (this.M) { this.M.poserHeros(g); } }
  // Les constructions passent l'une après l'autre, en laissant l'interface respirer
  file(f) { this.q = (this.q || Promise.resolve()).then(() => suite()).then(f).catch(e => console.error(e)); return this.q; }
  setHeros(look, mus, marks) { if (!this.ok) return; const k = JSON.stringify([look, mus.toFixed(2), marks]); if (k === this.kh) return; this.kh = k; this.file(() => { if (k !== this.kh) return; const g = heros(look, { mus, marks }), old = this.hero; this.hero = g; this.ranger(); old?.traverse(o => o.material?.dispose?.()); this.c.classList.add('pret'); }); }
  setMonde(etapes, futurs, o) { if (!this.ok) return; const k = JSON.stringify([etapes.map(e => ({ ...e, t: +e.t.toFixed(3) })), futurs, o, heure()]); if (k === this.km) return; this.km = k; this.file(() => { if (k !== this.km) return; this.M ||= new Monde(this.r); const T = trace(etapes, futurs); this.M.batir(T, { ...o, h: heure() }); this.ranger(); this.pret = 1; this.reps = null; this.c.classList.add('pret'); }); }
  async arene(id, look, mus, marks) { if (!this.ok) return; await this.file(() => { this.A ||= new Arene(this.r); this.A.poser(id, heros(look, { mus, marks, pose: 'garde' })); this.mode = 'arene'; this.c.classList.add('pret'); }); }
  geste(g) { this.A?.faire(g, (performance.now() - this.t0) / 1000); }
  cadrer(z) { this.zone = z; }
  image(dt) {
    if (!this.mode || this.perdu || document.hidden || !this.c.isConnected || !this.w) return; const b = this.c.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const t = this.doux ? 2 : (performance.now() - this.t0) / 1000, a = this.w / this.h;
    if (this.hero && this.mode !== 'arene') anime(this.hero, t);
    if (this.mode === 'arene') { if (this.A?.id) { anime(this.A.H, t); this.A.frame(t, dt, a); } return; }
    if (this.mode === 'atelier') { if (!this.hero) return; const c = this.Sc, [y, d] = { tete: [1.66, 2.05], haut: [1.3, 3.5], bas: [.42, 3.3] }[this.zone] || [.94, 5.4], k = 1 - Math.exp(-dt * 5); this.Sp.lerp(new THREE.Vector3(0, y + .18, d * Math.max(1, .92 / a * .62)), k); this.Sq.lerp(new THREE.Vector3(0, y, 0), k); c.aspect = a; c.position.copy(this.Sp); c.lookAt(this.Sq); c.updateProjectionMatrix(); this.Sg.rotation.y += ((this.rot || 0) + .32 - this.Sg.rotation.y) * k * 1.4; this.r.render(this.S.scene, c); return; }
    if (!this.pret) return; this.M.vue(this.mode); this.M.frame(t, dt, a, this.decal || [0, 0]);
    if (this.pins) { const L = this.mode === 'monde' ? this.M.ecran(this.w, this.h) : []; if (this.reps !== L.length || this.pins.childElementCount !== L.length) { this.reps = L.length; this.pins.innerHTML = L.map(l => `<button class="pin ${l.stub != null ? 'q' : ''}" ${l.stub != null ? `data-act="chemin" data-v="${l.stub}"` : `data-act="relire" data-v="${l.k}"`}>${l.nom}</button>`).join(''); } L.forEach((l, i) => { const e = this.pins.children[i]; e.style.transform = `translate(-50%,-100%) translate(${l.x.toFixed(1)}px,${Math.max(l.y, 96).toFixed(1)}px)`; e.style.opacity = l.vis ? 1 : 0; e.style.pointerEvents = l.vis ? '' : 'none'; }); }
  }
}
