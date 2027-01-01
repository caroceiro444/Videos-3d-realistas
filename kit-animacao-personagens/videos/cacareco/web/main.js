import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const PT = (location.hash || '').includes('pt');
const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0.05;
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const cyl = (r1, r2, h, seg = 12) => new THREE.CylinderGeometry(r1, r2, h, seg, 1);
const flagCanvas = (cols, vertical = false) => { const c = document.createElement('canvas'); c.width = 128; c.height = 80; const g = c.getContext('2d'); cols.forEach((col, i) => { g.fillStyle = col; if (vertical) g.fillRect(i * 128 / cols.length, 0, 128 / cols.length + 1, 80); else g.fillRect(0, i * 80 / cols.length, 128, 80 / cols.length + 1); }); return c; };
const lbl = (lines, w, h, bg, fg, o) => new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.label(lines, w, h, bg, fg, o)) });
const MX = {
  grass2: texM(P.grass(6), 1, 1), asphalt: texM(P.asphalt(), 52, 1), pave: texM(P.pave(), 1, 1), mud: texM(P.mud(), 1, 1), brick: texM(P.brick(), 1, 1),
  fac1: texM(P.facade(31, 30), 1, 1), fac2: texM(P.facade(32, 12), 1, 1), fac3: texM(P.facade(33, 200, 5, 3), 1, 1), fac4: texM(P.facade(34, 50, 7, 5), 1, 1), fac5: texM(P.facade(35, 95, 6, 4), 1, 1),
  floor: texM(P.planks(5), 1, 1), cream: toon({ color: '#efe3c6' }), board: toon({ color: '#1f3b34' }), paper: toon({ color: '#f7f4e8' }), gray: toon({ color: '#8a9099' }),
  urna: toon({ color: '#5f7fa8' }), dark: toon({ color: '#2a2530' }), glass: toon({ color: '#9fc4e0' }), crate: toon({ color: '#a9794a' }), hay: toon({ color: '#d9c15a' }),
  palm: toon({ color: '#3f8f45' }), sugar: toon({ color: '#80838c' }), sugarTop: toon({ color: '#4f8a4a' }), lamp: new THREE.MeshBasicMaterial({ color: '#fff0c0' }),
  pond: toon({ color: '#5aaec4' }), bar1: toon({ color: '#4a78c2' }), bar2: toon({ color: '#c23b3b' }), bar3: toon({ color: '#2f9e6a' }), gold: toon({ color: '#f2c14e' }),
  road: toon({ color: '#4b4e57' }),
};
MX.asphalt.map.repeat.set(52, 1);
// ground
add(tbox(2600, 1, 2600, 12), MX.grass2, 0, -0.5, 0, world, { cast: false });
const flat = (w, d, mat, x, z, t = 4, y = 0.02) => add(tbox(w, 0.04, d, t), mat, x, y, z, world, { cast: false });
flat(72, 40, MX.pave, 0, 6, 6);                       // plaza
flat(30, 22, MX.mud, 62, -1, 4, 0.025);               // zoo yard
flat(46, 22, MX.floor, -100, 0, 3, 0.03);             // hall floor
flat(10, 4.4, MX.pave, 62, 15, 3);                    // zoo path
// roads (asphalt strips with a dashed centre line)
{ const r1 = add(new THREE.PlaneGeometry(420, 12), MX.asphalt, 0, 0.03, 31, world, { cast: false }); r1.rotation.x = -Math.PI / 2;
  const r2 = add(new THREE.PlaneGeometry(420, 12), MX.asphalt, 400, 0.03, 0, world, { cast: false }); r2.rotation.x = -Math.PI / 2;
  flat(420, 4, MX.pave, 0, 24, 3, 0.035); flat(420, 4, MX.pave, 0, 38.5, 3, 0.035); flat(420, 3, MX.pave, 400, -7.5, 3, 0.035); }
// ---- city buildings ----
const bld = (x, z, w, d, h, mat, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g);
  add(tbox(w, h, d, 12), mat, 0, h / 2, 0, g); add(tbox(w + 0.6, 0.6, d + 0.6, 3), M.plaster, 0, h + 0.3, 0, g); return g; };
{ const r = P.rng(77), mats = [MX.fac1, MX.fac2, MX.fac3, MX.fac4, MX.fac5];
  for (let i = 0; i < 16; i++) bld(-120 + i * 15.5, 52 + (i % 3) * 3, 13 + r() * 4, 14, 14 + r() * 26, mats[i % 5]);
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) bld(sx * (48 + (i % 2) * 3), -12 + i * 9, 12, 8, 10 + r() * 18, mats[(i + (sx > 0 ? 2 : 0)) % 5], sx * Math.PI / 2 * 0);
  for (let i = 0; i < 14; i++) bld(-130 + i * 20, -75 - (i % 2) * 8, 16, 14, 25 + r() * 40, mats[(i * 2) % 5]);
  for (let i = 0; i < 8; i++) bld(-120 + i * 24, 80 + (i % 2) * 14, 16, 12, 30 + r() * 30, mats[(i + 1) % 5]); }
// ---- Câmara Municipal ----
const camara = new THREE.Group(); camara.position.set(0, 0, -27); world.add(camara);
add(tbox(36, 12, 14, 6), MX.cream, 0, 6, 0, camara);
for (let i = 0; i < 4; i++) { const h = 0.3 * (i + 1), d = 3.6 + (3 - i) * 1.6; add(tbox(28, h, d, 3), M.marbleTop, 0, h / 2, 7 + d / 2, camara); }
for (let i = 0; i < 6; i++) add(cyl(0.62, 0.7, 8, 14), M.marble, -10 + i * 4, 1.2 + 4, 8.6, camara);
add(tbox(28, 1.5, 4, 3), M.marbleTop, 0, 9.95, 8.8, camara);
{ const pl = new THREE.Mesh(new THREE.PlaneGeometry(15, 1.15), lbl([(PT ? 'CÂMARA MUNICIPAL' : 'CITY COUNCIL')], 1024, 128, '#f1ead8', '#241726')); pl.position.set(0, 9.95, 10.82); camara.add(pl); }
{ const sh = new THREE.Shape(); sh.moveTo(-14, 0); sh.lineTo(14, 0); sh.lineTo(0, 3.4); sh.closePath();
  add(new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }), M.marbleTop, 0, 10.7, 7, camara); }
add(tbox(1.8, 4.2, 0.5, 2), MX.dark, 0, 1.2 + 2.1, 7.05, camara);
add(tbox(2.6, 0.5, 0.7, 2), M.marbleTop, 0, 1.2 + 4.45, 7.1, camara);
for (const sx of [-1, 1]) add(tbox(0.35, 4.4, 0.6, 2), M.marbleTop, sx * 1.1, 1.2 + 2.2, 7.1, camara);
const flags = [];
for (const x of [-12, 12]) { add(cyl(0.08, 0.08, 6, 8), M.wood, x, 15, 3, camara);
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6, 10, 4), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(flagCanvas(x < 0 ? ['#ffffff', '#c23b3b', '#241726'] : ['#c23b3b', '#ffffff', '#c23b3b'])), side: THREE.DoubleSide }));
  fm.position.set(x + 1.4, 17.2, 3); fm.castShadow = true; fm.userData.base = fm.geometry.attributes.position.array.slice(); camara.add(fm); flags.push(fm); }
// journalist desk
add(tbox(1.9, 0.8, 1.1, 1), M.wood, -14, 0.4, 4.7, world); add(tbox(0.6, 0.22, 0.42, 1), MX.dark, -14.2, 0.9, 4.7, world); add(tbox(0.4, 0.02, 0.3, 1), MX.paper, -13.6, 0.82, 4.6, world);
// poster wall
const pwall = new THREE.Group(); pwall.position.set(-24, 0, -4); world.add(pwall);
add(tbox(18, 4.4, 0.6, 3), MX.brick, 0, 2.2, 0, pwall); add(tbox(18.6, 0.4, 1.0, 3), M.marbleTop, 0, 4.6, 0, pwall);
// ---- zoo ----
const ZX = 62;
{ const zg = new THREE.Group(); zg.position.set(ZX, 0, 0); world.add(zg);
  for (let i = 0; i <= 44; i++) add(cyl(0.05, 0.05, 1.7, 6), MX.dark, -13.2 + i * 0.6, 0.85, 9, zg, { cast: false });
  add(tbox(27, 0.12, 0.14, 2), MX.dark, 0, 1.65, 9, zg); add(tbox(27, 0.12, 0.14, 2), MX.dark, 0, 0.35, 9, zg);
  for (let i = 0; i <= 4; i++) add(tbox(0.3, 2.0, 0.3, 2), M.beam, -13.2 + i * 6.6, 1.0, 9, zg);
  for (const sx of [-1, 1]) { add(tbox(0.2, 1.6, 17, 3), MX.dark, sx * 13.4, 0.8, 0.5, zg, { cast: false }); }
  add(tbox(30, 5.2, 1.2, 3), M.stone, 0, 2.6, -10.6, zg);
  add(cyl(4, 4, 0.08, 24), MX.pond, 7, 0.07, -3.5, zg, { cast: false });
  const tr = add(cyl(0.5, 0.7, 6, 8), M.trunk, -10, 3, -6, zg);
  for (const [dx, dy, dz, r_] of [[0, 7.2, 0, 3.2], [-2.2, 6.4, 1, 2.4], [2.4, 6.6, -1, 2.5]]) add(new THREE.SphereGeometry(r_, 12, 10), M.bush, -10 + dx, dy, -6 + dz, zg);
  add(tbox(2.2, 1.0, 1.4, 1), MX.hay, -5.5, 0.5, 2.8, zg); add(tbox(1.6, 0.8, 1.2, 1), MX.hay, -3.8, 0.4, 3.9, zg);
  // gate arch with sign
  for (const sx of [-1, 1]) add(tbox(0.7, 5.0, 0.7, 2), M.stone, sx * 4.6, 2.5, 14.5, zg);
  add(tbox(10.4, 1.2, 0.8, 2), M.stone, 0, 5.4, 14.5, zg);
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.0), lbl([PT ? 'ZOOLÓGICO' : 'ZOO'], 768, 96, '#2f6b45', '#ffffff')); pl.position.set(0, 5.4, 14.92); zg.add(pl); }
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.95), lbl(['CACARECO'], 384, 150, '#f6ecd2', '#241726', { border: '#8a5a3a', bw: 12 })); pl.position.set(-3, 1.12, 9.12); zg.add(pl); }
  for (const tx of [-17, 18]) { add(cyl(0.3, 0.4, 3, 8), M.trunk, tx, 1.5, 17, zg); add(new THREE.SphereGeometry(2.2, 10, 8), M.bush, tx, 4.2, 17, zg); }
}
// ---- counting hall ----
const HX = -100;
{ const hg = new THREE.Group(); hg.position.set(HX, 0, 0); world.add(hg);
  add(tbox(46, 15, 0.5, 6), M.plaster2, 0, 7.5, -10.25, hg);
  for (const sx of [-1, 1]) add(tbox(0.5, 15, 20, 6), M.plaster2, sx * 23, 7.5, 0, hg);
  add(tbox(46.5, 0.4, 20.5, 6), MX.cream, 0, 15.2, 0, hg);
  for (let i = -3; i <= 3; i++) for (const z of [-5, 3]) add(cyl(0.9, 0.9, 0.12, 16), MX.lamp, i * 6, 14.95, z, hg, { cast: false });
  add(tbox(0.5, 0.35, 20, 4), M.beam, -23, 1.4, 0, hg);
  // tally board
  add(tbox(22, 13, 0.3, 4), MX.board, -1.5, 6.5, -9.7, hg);
  add(tbox(22.6, 0.4, 0.5, 4), M.beam, -1.5, 13.1, -9.6, hg);
  const dc = document.createElement('canvas'); dc.width = 1024; dc.height = 256; window.__tally = { c: dc, t: P.tex(dc), n: -1 };
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: window.__tally.t })); dm.position.set(1.8, 11.6, -9.52); hg.add(dm);
  window.__bars = [];
  const mkBar = (x, h, mat, name, labelLines, lw = 3.2) => { const b = add(tbox(1.0, 1, 1.4, 2), mat, x, 0, -8.8, hg); b.scale.y = 0.001; b.userData.h = h; b.position.y = 0;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw * 0.5), lbl(labelLines, 512, 256, '#f6ecd2', '#241726', { border: '#241726', bw: 10 })); pl.position.set(x, h + 0.7 + lw * 0.25 + (h < 1 ? 1.2 : 0), -8.0); hg.add(pl); pl.visible = false;
    window.__bars.push({ b, pl, name }); return b; };
  [0.64, 0.5, 0.45, 0.4, 0.35].forEach((h, i) => mkBar(-6.6 + i * 1.1, h, MX.bar1, 'h' + i, i === 0 ? (PT ? ['MELHOR', 'HUMANO', '~10 MIL'] : ['BEST', 'HUMAN', '~10K']) : [''], i === 0 ? 2.6 : 0.01));
  mkBar(-0.1, 6.08, MX.bar2, 'party', (PT ? ['PARTIDO MAIS', 'VOTADO', '~95 MIL'] : ['TOP PARTY', '~95K']), 3.6);
  mkBar(3.6, 6.4, MX.bar3, 'rhino', (PT ? ['CACARECO', '~100 MIL'] : ['CACARECO', '~100K']), 3.6);
  // counting table, ballots, urnas
  add(tbox(16, 0.9, 2.4, 2), M.wood, 0, 0.45, -3.2, hg); add(tbox(16.4, 0.1, 2.8, 2), M.beam, 0, 0.92, -3.2, hg);
  for (let i = 0; i < 9; i++) add(tbox(0.7, 0.12 + (i % 3) * 0.1, 0.9, 1), MX.paper, -6.6 + i * 1.65 + ((i * 7) % 3) * 0.1, 1.05 + (i % 3) * 0.05, -3.4 + ((i % 2) - 0.5) * 0.7, hg);
  for (const [ux, uz] of [[-9.5, -3.2], [9.6, -3.2], [-4, 0.6], [4.5, 0.9]]) { add(tbox(0.95, 1.2, 0.95, 1), MX.urna, ux, 0.6, uz, hg); add(tbox(1.05, 0.12, 1.05, 1), MX.dark, ux, 1.22, uz, hg); add(box(0.5, 0.04, 0.06), MX.paper, ux, 1.29, uz, hg, { cast: false }); }
  // judge bench
  add(tbox(5.4, 1.25, 1.7, 2), M.wood, -17, 0.62, 3.6, hg); add(tbox(5.8, 0.12, 2.0, 2), M.beam, -17, 1.28, 3.6, hg);
  add(tbox(6, 3.2, 0.4, 3), M.beam, -17, 1.6, 0.7, hg);
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), lbl([PT ? 'JUSTIÇA ELEITORAL' : 'ELECTORAL COURT'], 768, 150, '#2c2a36', '#f2c14e')); pl.position.set(-17, 0.75, 4.47); hg.add(pl); }
  add(tbox(1.0, 0.18, 0.9, 1), MX.paper, -17.4, 1.43, 3.7, hg); add(tbox(0.9, 0.3, 0.8, 1), MX.paper, -17.4, 1.55, 3.7, hg); add(tbox(0.9, 0.4, 0.8, 1), MX.paper, -17.4, 1.65, 3.7, hg);
  for (const sx of [-1, 1]) { add(cyl(0.05, 0.05, 4, 6), M.wood, -17 + sx * 3.5, 2.0, 0.9, hg); const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(flagCanvas(sx < 0 ? ['#2f9e6a', '#f2c14e', '#2f9e6a'] : ['#c23b3b', '#ffffff', '#c23b3b'], true)), side: THREE.DoubleSide })); fm.position.set(-17 + sx * 3.5 + 0.9, 3.5, 0.9); hg.add(fm); }
  // rubber stamp
  window.__stamp = new THREE.Group(); window.__stamp.position.set(HX - 17.4, 1.86, 3.7); world.add(window.__stamp);
  add(tbox(0.9, 0.3, 0.7, 1), MX.dark, 0, 0.15, 0, window.__stamp); add(cyl(0.12, 0.12, 0.7, 8), M.wood, 0, 0.65, 0, window.__stamp); add(new THREE.SphereGeometry(0.2, 10, 8), M.wood, 0, 1.05, 0, window.__stamp);
}
// ---- cars ----
const carList = [];
const car = (col, x0, v, z, dir) => { const g = new THREE.Group(); world.add(g); const cm = toon({ color: col });
  add(tbox(4.4, 0.75, 1.9, 2), cm, 0, 0.8, 0, g); add(tbox(2.3, 0.75, 1.7, 2), cm, -0.2, 1.52, 0, g); add(tbox(2.35, 0.55, 1.72, 2), MX.glass, -0.2, 1.55, 0, g, { cast: false });
  add(tbox(0.3, 0.3, 1.9, 1), M.bronze, 2.25, 0.7, 0, g); add(tbox(0.3, 0.3, 1.9, 1), M.bronze, -2.25, 0.7, 0, g);
  for (const wx of [-1.4, 1.4]) for (const wz of [-0.95, 0.95]) { const w = add(cyl(0.42, 0.42, 0.3, 14), MX.dark, wx, 0.42, wz, g); w.rotation.x = Math.PI / 2; }
  g.userData = { x0, v, z, dir }; carList.push(g); return g; };
[['#c23b3b', -27, 0.16, 29], ['#3d7fd1', -52, 0.2, 29], ['#f2c14e', 60, 0.14, 29], ['#2f9e6a', 29, -0.18, 33], ['#e8e0d0', 40, -0.15, 33], ['#8a5da8', -70, -0.2, 33]].forEach(([c, x, v, z]) => car(c, x, v, z, v > 0 ? 1 : -1));
// ---- truck (for the trip back to Rio) ----
const truck = new THREE.Group(); world.add(truck);
{ const tc = toon({ color: '#c25a2e' });
  add(tbox(2.4, 1.8, 2.2, 2), tc, 2.2, 1.7, 0, truck); add(tbox(1.2, 0.9, 2.2, 2), tc, 3.7, 1.15, 0, truck); add(tbox(0.12, 0.8, 1.9, 1), MX.glass, 3.28, 2.0, 0, truck, { cast: false });
  add(tbox(5.4, 0.3, 2.3, 2), MX.dark, -1.0, 0.95, 0, truck);
  for (const sz of [-1, 1]) { add(tbox(5.2, 0.9, 0.12, 2), MX.crate, -1.0, 1.55, sz * 1.1, truck); }
  add(tbox(0.12, 0.9, 2.2, 2), MX.crate, -3.6, 1.55, 0, truck);
  for (const wx of [-2.4, -0.6, 2.6]) for (const wz of [-1.15, 1.15]) { const w = add(cyl(0.55, 0.55, 0.35, 14), MX.dark, wx, 0.55, wz, truck); w.rotation.x = Math.PI / 2; }
  add(cyl(0.05, 0.05, 2.2, 6), M.wood, -3.4, 2.2, 0, truck); const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(flagCanvas(['#2f9e6a', '#f2c14e', '#2f9e6a'])), side: THREE.DoubleSide })); fm.position.set(-3.4, 3.0, 0.55); fm.rotation.y = Math.PI / 2; truck.add(fm); }
// ---- Rio road ----
{ const rg = new THREE.Group(); rg.position.set(400, 0, 0); world.add(rg);
  const palm = (x, z, h = 7, lean = 0.25) => { const g = new THREE.Group(); g.position.set(x, 0, z); rg.add(g);
    for (let i = 0; i < 6; i++) { const t = i / 5; add(cyl(0.28 - t * 0.08, 0.32 - t * 0.08, h / 6 + 0.1, 8), M.trunk, lean * t * t * 3, h / 12 + t * h * 0.93 / 1.0 * (1 - 0) * 0.92 + 0, 0, g); }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, fr = add(new THREE.ConeGeometry(0.5, 4.2, 4), MX.palm, Math.cos(a) * 1.7 + lean * 3, h * 0.98 - 0.35, Math.sin(a) * 1.7, g); fr.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); fr.scale.set(1, 1, 0.3); }
    add(new THREE.SphereGeometry(0.4, 8, 6), MX.crate, lean * 3, h * 0.97 - 0.5, 0, g); return g; };
  [[-26, -12], [-14, -13], [-2, -14], [10, -12], [22, -13], [34, -12], [-38, -14], [46, -13]].forEach(([x, z], i) => palm(x, z, 6 + (i % 3), 0.2 * (i % 2 ? 1 : -1)));
  const s1 = add(new THREE.SphereGeometry(22, 28, 16), MX.sugar, 30, -2, -95, rg, { cast: false }); s1.scale.set(1, 1.7, 1);
  const s1t = add(new THREE.SphereGeometry(22.2, 28, 8, 0, Math.PI * 2, 0, 0.55), MX.sugarTop, 30, -2, -95, rg, { cast: false }); s1t.scale.set(1, 1.7, 1);
  const s2 = add(new THREE.SphereGeometry(15, 24, 14), MX.sugar, 62, -2, -88, rg, { cast: false }); s2.scale.set(1, 1.5, 1);
  for (let i = 0; i < 6; i++) { const hh = add(new THREE.SphereGeometry(30 + i * 3, 20, 10), i % 2 ? M.hill : M.hillFar, -60 + i * 40, -14, -110 - (i % 2) * 10, rg, { cast: false }); hh.scale.y = 0.6; }
  add(cyl(0.12, 0.12, 4.2, 8), MX.dark, 2, 2.1, -9.0, rg); add(cyl(0.12, 0.12, 4.2, 8), MX.dark, 8, 2.1, -9.0, rg);
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.4), lbl(['RIO DE JANEIRO', '→'], 768, 300, '#2f6b45', '#ffffff', { border: '#ffffff', bw: 14 })); pl.position.set(5, 3.6, -8.9); pl.castShadow = true; rg.add(pl); }
}
// ---- trees + hills + clouds ----
const cypress = (x, z, h = 7) => { const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g); add(cyl(0.2, 0.28, 1.4, 6), M.trunk, 0, 0.7, 0, g); add(new THREE.SphereGeometry(2.2, 10, 8), M.bush, 0, 3.4, 0, g).scale.set(1, h / 5, 1); return g; };
{ const rt = P.rng(44);
  for (let i = 0; i < 26; i++) { const x = -34 + rt() * 70, z = 20 + rt() * 3; if (i % 3) continue; cypress(x, z, 6 + rt() * 2); }
  for (const x of [-34, -30, 30, 34]) cypress(x, -10, 7);
  for (let i = 0; i < 20; i++) { const a = rt() * Math.PI * 2, d = 260 + rt() * 200; const hx = Math.cos(a) * d, hz = Math.sin(a) * d, r0 = 40 + rt() * 40, sy = 0.5 + rt() * 0.3; if (Math.hypot(hx - 400, hz) < 160) continue; const h = add(new THREE.SphereGeometry(r0, 20, 10), i % 2 ? M.hill : M.hillFar, hx, -14, hz, world, { cast: false }); h.scale.y = sy; }
  for (let i = 0; i < 12; i++) { const a = rt() * Math.PI * 2, d = 640 + rt() * 160, hh = 120 + rt() * 100, r_ = 110 + rt() * 60; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -5, Math.sin(a) * d); world.add(g); add(new THREE.ConeGeometry(r_, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); } }
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
const helmet = new THREE.Group(); helmet.visible = false;

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  for (const c of carList) { const u = c.userData; c.position.set(((u.x0 + u.v * f * 1.0 + 130) % 260 + 260) % 260 - 130, 0, u.z); c.rotation.y = u.dir > 0 ? 0 : Math.PI; }
  for (const fm of flags) { const pa = fm.geometry.attributes.position, base = fm.userData.base; for (let i = 0; i < pa.count; i++) { const x = base[i * 3]; pa.setZ(i, Math.sin(f * 0.22 + x * 2.6) * 0.12 * (x + 1.3)); } pa.needsUpdate = true; }
  // tally bars + counter
  const K = S.bars || { h: 0, p: 0, r: 0 };
  for (const o of window.__bars) { const k = o.name === 'rhino' ? K.r : o.name === 'party' ? K.p : K.h; const hh = o.b.userData.h * Math.max(0.001, k); o.b.scale.y = hh; o.b.position.y = hh / 2; o.pl.visible = k > 0.97; }
  const tl = window.__tally, n = S.tally ?? 0;
  if (tl.n !== n) { tl.n = n; const g = tl.c.getContext('2d'); g.fillStyle = '#10201c'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 246);
    g.textAlign = 'center'; g.fillStyle = '#9fd4b8'; g.font = '900 52px "Arial Black","DejaVu Sans",sans-serif'; g.fillText((PT ? 'VOTOS PARA CACARECO' : 'VOTES FOR CACARECO'), 512, 70);
    g.fillStyle = '#f2c14e'; g.font = '900 150px "Arial Black","DejaVu Sans",sans-serif'; g.fillText(n.toLocaleString('pt-BR').replace(/,/g, '.'), 512, 200); tl.t.needsUpdate = true; }
  // stamp
  const sp = window.__stamp, st = S.stamp ?? 0; sp.visible = S.stampOn !== false; sp.position.y = 1.86 + Math.max(0, st) * 1.2; sp.position.x = HX - 17.4; sp.rotation.z = (S.stampRoll || 0);
  // truck
  const T_ = S.truck; if (T_) { truck.visible = true; truck.position.set(T_.x, 0, T_.z); truck.rotation.y = T_.ry || 0; } else truck.visible = false;
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const helmetState = () => {};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

const OLD_A = [0,70,116,182,232,269,322,368,428,480,516,566,629,689,782,851,881,936,1008,1060];
const NEW_A = [0,101,151,199,235,267,325,371,425,480,522,588,642,689,776,846,886,939,1016,1067];
const warp = (f) => { f = Math.min(f, 1066); let i = 0; while (i < NEW_A.length - 2 && f >= NEW_A[i + 1]) i++; const t = (f - NEW_A[i]) / (NEW_A[i + 1] - NEW_A[i]); return Math.round(OLD_A[i] + t * (OLD_A[i + 1] - OLD_A[i])); };
window.renderFrame = (f) => { f = PT ? f : warp(f);
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = PT ? 1060 : 1067;
window.ready = true;
