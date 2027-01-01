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
// ===================== Sinodo do Cadaver: Roma, 897 =====================
const GOLD = toon({ color: '#d9a845' }), RED = toon({ color: '#8c2230' }), NAVY = toon({ color: '#2a3f7a' }), DKW = toon({ color: '#4a3020' });
const WATER = toon({ color: '#4f8fb0' }), CREAM = toon({ color: '#e9dcc0' }), CYP = toon({ color: '#3b6a3a' }), TERRA = toon({ color: '#b8683c' });
const FLAME = new THREE.MeshBasicMaterial({ color: '#ff9a2f' }), GLOW = new THREE.MeshBasicMaterial({ color: '#ffe9b0' }), DARK = toon({ color: '#16121a' });
const IRON = toon({ color: '#3a3a40' });
const HX = 0, TX = 300, PX = 600, CX = 900, RX = 1200;   // hall, tiber, plaza, cell, crypt (x offsets)
const GRP = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); world.add(g); return g; };
const torchPost = (g, x, z, h = 2.6) => { add(cyl(0.06, 0.08, h, 6), M.wood, x, h / 2, z, g); add(new THREE.ConeGeometry(0.18, 0.5, 6), FLAME, x, h + 0.2, z, g, { cast: false }); };
// ground far away (so nothing floats)
add(tbox(4000, 1, 400, 12), MX.grass2, 600, -0.55, 0, world, { cast: false });

// ---------- HALL (basilica) ----------
{ const g = GRP(HX);
  add(tbox(32, 0.1, 30, 3), M.marble, 0, -0.03, 0, g, { cast: false });
  add(tbox(3.4, 0.03, 20, 3), RED, 0, 0.035, 2, g, { cast: false });
  add(tbox(32, 15, 0.6, 6), M.plaster2, 0, 7.5, -11, g, { cast: false }); add(tbox(0.6, 15, 30, 6), M.plaster2, -16, 7.5, 0, g, { cast: false }); add(tbox(0.6, 15, 30, 6), M.plaster2, 16, 7.5, 0, g, { cast: false });
  add(tbox(32, 0.5, 30, 4), M.beam, 0, 12.6, 0, g, { cast: false });
  for (let i = -3; i <= 3; i++) add(tbox(0.5, 0.5, 30, 1), DKW, i * 4.6, 12.2, 0, g, { cast: false });
  // apse
  add(tbox(8.4, 11, 0.2, 2), NAVY, 0, 5.5, -10.6, g); add(cyl(4.2, 4.2, 0.2, 24), NAVY, 0, 11, -10.6, g).rotation.x = Math.PI / 2;
  add(tbox(9, 0.35, 0.3, 1), GOLD, 0, 0.3, -10.5, g); for (const s of [-1, 1]) add(tbox(0.3, 11, 0.3, 1), GOLD, s * 4.3, 5.5, -10.5, g);
  add(tbox(0.5, 3.4, 0.2, 1), GOLD, 0, 7.5, -10.45, g); add(tbox(2.2, 0.5, 0.2, 1), GOLD, 0, 8.3, -10.45, g);
  // columns
  for (const s of [-1, 1]) for (let z = -8; z <= 10; z += 4) { add(cyl(0.6, 0.66, 11.4, 14), M.marble, s * 9, 5.8, z, g); add(tbox(1.6, 0.4, 1.6, 1), GOLD, s * 9, 11.6, z, g); add(tbox(1.5, 0.4, 1.5, 1), M.marbleTop, s * 9, 0.2, z, g); }
  for (const s of [-1, 1]) for (const z of [-4, 4]) add(tbox(0.2, 5, 2.2, 1), GLOW, s * 15.6, 7.5, z, g, { cast: false });
  // dais + throne
  add(tbox(9, 0.28, 6.4, 2), M.marbleTop, 0, 0.14, -7.4, g); add(tbox(7, 0.25, 5, 2), M.marbleTop, 0, 0.4, -7.6, g);
  add(tbox(2.4, 4.4, 0.4, 1), GOLD, 0, 2.7, -9.0, g); add(tbox(2.8, 0.5, 0.5, 1), RED, 0, 5.0, -9.0, g);
  for (const s of [-1, 1]) add(tbox(0.4, 1.0, 1.7, 1), GOLD, s * 1.0, 1.0, -8.1, g);
  add(tbox(1.8, 0.55, 1.2, 1), RED, 0, 0.78, -7.0, g);   // seat front block (hides the legs)
  // pews
  for (const s of [-1, 1]) for (const z of [-4.6, -3.0, -1.4]) { add(tbox(1.6, 0.5, 1.4, 1), M.wood, s * 3.7, 0.25, z, g); add(tbox(0.2, 1.1, 1.4, 1), DKW, s * 4.6, 0.8, z, g); }
  // podium (defense) in front of the dais
  add(tbox(1.0, 1.1, 0.7, 1), M.wood, -2.2, 0.55, -2.2, g); add(tbox(1.2, 0.1, 0.9, 1), DKW, -2.2, 1.15, -2.3, g);
  for (const s of [-1, 1]) torchPost(g, s * 6.5, -9, 3.2);
}

// ---------- TIBER (quay + river) ----------
{ const g = GRP(TX);
  add(tbox(120, 3.0, 80, 4), M.stone, -60, 1.5, 0, g);                       // quay (top y=3)
  add(tbox(120, 0.06, 80, 3), MX.pave, -60, 3.02, 0, g, { cast: false });
  add(tbox(160, 0.3, 160, 12), WATER, 70, 0.1, 0, g, { cast: false });
  add(tbox(0.4, 0.9, 80, 2), M.stone, -0.2, 3.45, 0, g);                      // parapet (gap handled by camera)
  add(tbox(120, 0.6, 160, 8), M.stone, 140, 1.5, 0, g);                       // far bank
  for (let i = 0; i < 9; i++) { const x = 92 + i * 9, h = 5 + (i * 7) % 5; add(tbox(7, h, 6, 3), i % 2 ? MX.fac1 : MX.fac3, x, h / 2 + 1.5, -28 + (i % 3) * 14, g); add(tbox(7.4, 0.4, 6.4, 1), TERRA, x, h + 1.7, -28 + (i % 3) * 14, g); }
  // bridge in the distance
  add(tbox(60, 0.8, 5, 3), M.stone, 70, 4.2, -42, g); for (let i = 0; i < 4; i++) add(tbox(3, 4, 5, 2), M.stone, 46 + i * 16, 2, -42, g);
  for (let i = 0; i < 7; i++) { const z = -30 + i * 9; add(cyl(0.2, 0.3, 3, 6), M.trunk, -9, 4.5, z, g); add(new THREE.ConeGeometry(1.2, 5, 7), CYP, -9, 6.5, z, g); }
}

// ---------- PLAZA (gate, crowd) ----------
{ const g = GRP(PX);
  add(tbox(80, 0.1, 60, 4), MX.pave, 0, -0.03, 0, g, { cast: false });
  add(tbox(46, 9, 1.6, 4), M.stone, 0, 4.5, -14, g, { cast: false }); add(tbox(6, 6, 1.8, 1), DARK, 0, 3, -14, g, { cast: false }); add(cyl(3, 3, 1.8, 18), DARK, 0, 6, -14, g).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { add(tbox(2.4, 11.5, 2.4, 2), M.stone, s * 4.6, 5.75, -14, g); add(tbox(3, 0.5, 3, 1), GOLD, s * 4.6, 11.7, -14, g); }
  for (const [x, w, h, m] of [[-24, 8, 7, MX.fac1], [-16, 7, 9, MX.fac3], [16, 7, 8, MX.fac4], [24, 8, 6, MX.fac5], [-32, 8, 6, MX.fac2], [32, 8, 7, MX.fac1]]) { add(tbox(w, h, 5, 3), m, x, h / 2, -10, g); add(tbox(w + 0.5, 0.5, 5.5, 1), TERRA, x, h + 0.25, -10, g); }
  for (const s of [-1, 1]) for (const z of [-6, 2]) torchPost(g, s * 11, z, 3);
  add(cyl(0.7, 0.9, 6, 12), M.marble, -10, 3, -4, g); add(tbox(1.8, 0.4, 1.8, 1), GOLD, -10, 6.2, -4, g);
}

// ---------- CELL ----------
{ const g = GRP(CX);
  add(tbox(14, 0.1, 12, 3), M.stone, 0, -0.03, 0, g, { cast: false });
  add(tbox(14, 8, 0.6, 3), M.stone, 0, 4, -5, g, { cast: false }); add(tbox(0.6, 8, 12, 3), M.stone, -7, 4, 0, g, { cast: false }); add(tbox(0.6, 8, 12, 3), M.stone, 7, 4, 0, g, { cast: false });
  add(tbox(14, 0.5, 12, 3), M.stone, 0, 8.3, 0, g, { cast: false });
  add(tbox(1.6, 1.8, 0.2, 1), GLOW, 3.6, 5, -4.65, g, { cast: false });
  for (let i = -2; i <= 2; i++) add(tbox(0.08, 1.9, 0.12, 1), IRON, 3.6 + i * 0.3, 5, -4.55, g);
  add(tbox(2.6, 0.45, 1.1, 1), M.wood, -0.2, 0.22, -3.8, g); add(tbox(2.5, 0.12, 1.0, 1), MX.hay, -0.2, 0.5, -3.8, g);
  add(cyl(0.3, 0.25, 0.5, 8), M.wood, 3.4, 0.25, -3.6, g);
  for (let i = -9; i <= 9; i++) add(cyl(0.028, 0.028, 4.5, 6), IRON, i * 0.4, 2.25, 1.2, g);
  add(tbox(7.4, 0.06, 0.06, 1), IRON, 0, 0.8, 1.2, g); add(tbox(7.4, 0.06, 0.06, 1), IRON, 0, 3.6, 1.2, g);
  for (const s of [-1, 1]) torchPost(g, s * 6.2, -4.2, 3.4);
}

// ---------- CRYPT ----------
const crypt = GRP(RX);
{ const g = crypt;
  add(tbox(16, 0.1, 14, 3), M.stone, 0, -0.03, 0, g, { cast: false });
  add(tbox(16, 7, 0.6, 3), M.stone, 0, 3.5, -6, g, { cast: false }); add(tbox(0.6, 7, 14, 3), M.stone, -8, 3.5, 0, g, { cast: false }); add(tbox(0.6, 7, 14, 3), M.stone, 8, 3.5, 0, g, { cast: false });
  add(tbox(16, 0.5, 14, 3), M.stone, 0, 7.3, 0, g, { cast: false });
  for (const s of [-1, 1]) { add(tbox(1.2, 7, 1.2, 1), M.stone, s * 4.2, 3.5, -5.2, g); torchPost(g, s * 6.8, -5.4, 3.2); }
  add(tbox(2.0, 1.0, 1.1, 1), M.marble, 0, 0.5, 0, g);            // sarcophagus
  window.__lid = add(tbox(2.2, 0.28, 1.2, 1), M.marbleTop, 0, 1.14, 0, g);
  for (const x of [-5.4, 5.4]) add(tbox(0.9, 0.9, 0.9, 1), MX.crate, x, 0.45, -3.5, g);
}

const flags = []; const ships = []; const vp = { visible: false }; const vpFlag = { position: {} };
// clouds
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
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
      float rel = (ds - d)/d; float same = step(.96, dot(n, ns));
      e = max(e, mix(smoothstep(.006, .02, rel), smoothstep(.12, .3, rel), same));   // depth jump, near side only (grazing planes need a bigger jump)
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
  for (const fm of flags) { const pa = fm.geometry.attributes.position, base = fm.userData.base, w = fm.userData.w || 2.6; for (let i = 0; i < pa.count; i++) { const x = base[i * 3]; pa.setZ(i, Math.sin(f * 0.22 + x * 2.6) * 0.1 * (x + w / 2) * (w / 2.6)); } pa.needsUpdate = true; }
  window.__lid.position.x = (S.lid || 0) * 1.7; window.__lid.rotation.y = (S.lid || 0) * 0.25;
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

window.renderFrame = (f) => { 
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
window.TOTAL = TOTAL;
window.ready = true;
