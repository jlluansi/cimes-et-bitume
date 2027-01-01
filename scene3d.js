import * as THREE from './three.module.min.js';
// Lumière de studio : ciel doux, soleil bas, reflets discrets.
export function ciel(r, top = '#c4d0d4', mid = '#dcd9d0', low = '#6d6a62', sun = '#ffe6c4') {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 24), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) }, d: { value: new THREE.Color(sun) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,c,d;void main(){vec3 k=mix(b,a,smoothstep(0.,.7,p.y));k=mix(k,c,smoothstep(.02,-.25,p.y));k+=d*3.*smoothstep(.9,1.,dot(p,normalize(vec3(-.6,.6,.55))));gl_FragColor=vec4(k*.62,1.);}' });
  s.add(new THREE.Mesh(g, m)); const p = new THREE.PMREMGenerator(r), e = p.fromScene(s, .03).texture; p.dispose(); g.dispose(); m.dispose(); return e;
}
export function reglages(r) { r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.35; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
export function soleil(size, res = 1024) { const l = new THREE.DirectionalLight('#ffe3c2', 3.1); l.castShadow = true; l.shadow.mapSize.set(res, res); const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .1; c.far = size * 8; l.shadow.radius = 5; l.shadow.normalBias = .012 * size; l.shadow.bias = -.0004; return l; }
export function studio(r, fond = '#b4b8b6') {
  reglages(r); const scene = new THREE.Scene(); scene.background = new THREE.Color(fond); scene.environment = ciel(r); scene.environmentIntensity = .85; scene.fog = new THREE.Fog(fond, 8, 15);
  const l = soleil(2.6, 2048); l.position.set(-3.2, 4.4, 3.6); l.target.position.set(0, .9, 0); scene.add(l, l.target);
  const f = new THREE.DirectionalLight('#9fb4c4', .7); f.position.set(3, 2, -3); scene.add(f);
  const s = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: '#a9adaa', roughness: 1 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; scene.add(s);
  return { scene, sun: l, sol: s };
}
