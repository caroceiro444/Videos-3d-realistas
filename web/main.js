import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { HD, brickWall, normalFrom, glassMaps, skyEnv, leafyTree, hdCampo, hdTowers, hdPaving, hdStreet } from './hd.js';
import { makeCarKit } from './carro.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const PT = (location.hash || '').includes('pt');
const REAL = (location.hash || '').includes('real');
const LIMPO = (location.hash || '').includes('limpo'); // rua aberta: sem prédios nem objetos
const KL = REAL ? 3.1 : 1;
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
const METALS = new Set(['#2a2a30', '#c9a23a', '#5c5a57', '#b08a4a', '#d9b34a']);
const toon = (opts) => { if (!REAL) return new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
  const { gradientMap, ...o } = opts; const metal = METALS.has(o.color);
  const mt = new THREE.MeshStandardMaterial({ roughness: metal ? 0.34 : 0.86, metalness: metal ? 0.75 : 0, ...o });
  if (o.map) { mt.bumpMap = o.map; mt.bumpScale = 1.6; } return mt; };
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
// ===================== Ratos de Autun (tribunal, campo, vila) =====================
const GOLD = toon({ color: '#d9a845' }), RED = toon({ color: '#8c2230' }), DKW = toon({ color: '#4a3020' }), CREAM = toon({ color: '#e9dcc0' });
const FLAME = new THREE.MeshBasicMaterial({ color: '#ff9a2f' }), GLOW = new THREE.MeshBasicMaterial({ color: '#ffe9b0' }), DARK = toon({ color: '#16121a' });
const BAR = toon({ color: '#d9b34a' }), BARH = toon({ color: '#f1c85a' }), BAREG = toon({ color: '#8a6a3a' }), TERRA = toon({ color: '#b8683c' }), BARNR = toon({ color: '#a8402e' }), GRN = toon({ color: '#7a8f3a' });
const HX = 0, FX = 300, VX = 600;
const GRP = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); world.add(g); return g; };
const torchPost = (g, x, z, h = 2.6) => { add(cyl(0.06, 0.08, h, 6), M.wood, x, h / 2, z, g); add(new THREE.ConeGeometry(0.18, 0.5, 6), FLAME, x, h + 0.2, z, g, { cast: false }); };
add(tbox(4000, 1, 400, 12), MX.grass2, 600, -0.55, 0, world, { cast: false });
window.__lid = { position: {}, rotation: {} };

// ---------- texturas realistas ----------
const mkc = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const grain = (g, w, h, r, n, a) => { for (let i = 0; i < n; i++) { const v = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } };
const texCobble = () => { const r = P.rng(5); return mkc(1024, 1024, (g, w, h) => { g.fillStyle = '#26231f'; g.fillRect(0, 0, w, h); const n = 14, cw = w / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const off = (j % 2) * cw / 2; for (const dx of [0, -w]) { const x = i * cw + off + dx + 3 + r() * 3, y = j * cw + 3 + r() * 3, sw = cw - 8 + r() * 3, sh = cw - 8 + r() * 3; const l = 30 + r() * 20, hh = 28 + r() * 14;
    const gr = g.createLinearGradient(x, y, x + sw, y + sh); gr.addColorStop(0, `hsl(${hh},7%,${l + 9}%)`); gr.addColorStop(1, `hsl(${hh},8%,${l - 6}%)`); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, sw, sh, 12 + r() * 8); g.fill(); } }
  grain(g, w, h, r, 26000, 0.22); }); };
const texAshlar = () => { const r = P.rng(8); return mkc(1024, 1024, (g, w, h) => { g.fillStyle = '#6f695f'; g.fillRect(0, 0, w, h); const rows = 16, rh = h / rows;
  for (let j = 0; j < rows; j++) { let x = -r() * 120; while (x < w) { const bw = 110 + r() * 110, l = 50 + r() * 14 - j * 0.1; g.fillStyle = `hsl(${36 + r() * 8},${9 + r() * 6}%,${l}%)`; g.fillRect(x + 2, j * rh + 2, bw - 4, rh - 4);
    const gr = g.createLinearGradient(0, j * rh, 0, (j + 1) * rh); gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = gr; g.fillRect(x + 2, j * rh + 2, bw - 4, rh - 4); x += bw; } }
  for (let i = 0; i < 70; i++) { const x = r() * w, ww = 6 + r() * 26; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(25,22,18,${0.05 + r() * 0.1})`); gr.addColorStop(1, 'rgba(25,22,18,0)'); g.fillStyle = gr; g.fillRect(x, r() * h * 0.5, ww, h * (0.3 + r() * 0.5)); }
  grain(g, w, h, r, 30000, 0.2); }); };
const texBrick = (seed, tone) => { const r = P.rng(seed); return mkc(512, 512, (g, w, h) => { g.fillStyle = '#a39a88'; g.fillRect(0, 0, w, h); const bh = 12, bw = 37;
  for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const x = i * bw + (j % 2) * bw / 2; g.fillStyle = `hsl(${tone[0] + r() * 6},${tone[1] + r() * 8}%,${tone[2] + r() * 9}%)`; g.fillRect(x + 1, j * bh + 1, bw - 2, bh - 2); }
  grain(g, w, h, r, 9000, 0.18);
  for (const x0 of [52, 316]) { const y0 = 78, ww = 144, hh = 250; g.fillStyle = '#cfcabd'; g.fillRect(x0 - 8, y0 - 8, ww + 16, hh + 16); const gl = g.createLinearGradient(x0, y0, x0 + ww, y0 + hh); gl.addColorStop(0, '#34445a'); gl.addColorStop(0.5, '#1c2531'); gl.addColorStop(1, '#2b3a4c'); g.fillStyle = gl; g.fillRect(x0, y0, ww, hh);
    g.fillStyle = '#d8d4c8'; g.fillRect(x0 + ww / 2 - 3, y0, 6, hh); g.fillRect(x0, y0 + hh * 0.45, ww, 6); g.fillStyle = '#b9b4a6'; g.fillRect(x0 - 14, y0 + hh + 8, ww + 28, 10); } }); };
const texFlag = () => { const r = P.rng(12); return mkc(1024, 1024, (g, w, h) => { g.fillStyle = '#4b4741'; g.fillRect(0, 0, w, h); const n = 4, s = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = `hsl(${34 + r() * 10},${4 + r() * 5}%,${46 + r() * 14}%)`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
  grain(g, w, h, r, 30000, 0.25); }); };
if (REAL) { const st = (c, c2 = '#ffffff') => toon({ map: P.tex(c), color: c2 });
  M.stone = st(texAshlar()); MX.road = st(texCobble()); MX.pave = st(texFlag()); MX.gray = st(texFlag());
  MX.fac1 = st(texBrick(31, [28, 34, 36])); MX.fac4 = st(texBrick(34, [22, 40, 30])); MX.fac5 = st(texBrick(35, [34, 30, 40])); }
// ---------- RUA (dia, aberta) ----------
const SEM = { arm: 0, lamp: 0, boom: 0, gas: 0 };
const LAMPR = new THREE.MeshBasicMaterial({ color: '#7a2020' }), LAMPG = new THREE.MeshBasicMaterial({ color: '#1f5a30' });
let semArmL, semArmR, semLantern, semLever, semPole;
const IRON = toon({ color: '#2a2a30' }), BRASS = toon({ color: '#c9a23a' }), GLASSM = toon({ color: '#1f2c3a' }), LEATH = toon({ color: '#1c1614' });
const STD = (color, rough = 0.7, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
const texAsphalt = () => { const r = P.rng(21); return mkc(1024, 1024, (g, w, h) => { g.fillStyle = '#3a3c40'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(20,20,22,${0.05 + r() * 0.1})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 80, 10 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (const x of [w * 0.3, w * 0.7]) { g.fillStyle = 'rgba(15,15,18,0.12)'; g.fillRect(x - 60, 0, 120, h); }
  grain(g, w, h, r, 90000, 0.35); for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(10,10,12,.5)'; g.lineWidth = 1.5; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 80; y += r() * 60; g.lineTo(x, y); } g.stroke(); } }); };
const texFloors = (seed, wall, trim) => { const r = P.rng(seed); return mkc(512, 512, (g, w, h) => { g.fillStyle = wall; g.fillRect(0, 0, w, h); if (HD) brickWall(g, w, h, wall); grain(g, w, h, r, 14000, 0.12);
  g.fillStyle = trim; g.fillRect(0, h - 22, w, 22); g.fillRect(0, 0, w, 8);
  const x0 = 120, ww = 270, y0 = 70, hh = 330; g.fillStyle = '#e9e5da'; g.fillRect(x0 - 16, y0 - 16, ww + 32, hh + 40);
  const gl = g.createLinearGradient(x0, y0, x0 + ww, y0 + hh); gl.addColorStop(0, '#5a7390'); gl.addColorStop(0.45, '#2b3b50'); gl.addColorStop(1, '#4a6080'); g.fillStyle = gl; g.fillRect(x0, y0, ww, hh);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x0, y0 + 40); g.lineTo(x0 + 120, y0); g.lineTo(x0 + 190, y0); g.lineTo(x0, y0 + 160); g.fill();
  g.fillStyle = '#e9e5da'; g.fillRect(x0 + ww / 2 - 5, y0, 10, hh); g.fillRect(x0, y0 + hh * 0.38, ww, 8); g.fillStyle = '#b5b0a2'; g.fillRect(x0 - 26, y0 + hh + 24, ww + 52, 14);
  g.fillStyle = '#2a2a2e'; for (let i = 0; i < 9; i++) g.fillRect(x0 - 12 + i * 34, y0 + hh + 40, 4, 40); g.fillRect(x0 - 12, y0 + hh + 40, ww + 24, 5); g.fillRect(x0 - 12, y0 + hh + 76, ww + 24, 5); }); };
const texShop = (seed, awn) => { const r = P.rng(seed); return mkc(512, 512, (g, w, h) => { g.fillStyle = '#6c6a66'; g.fillRect(0, 0, w, h); grain(g, w, h, r, 9000, 0.1);
  g.fillStyle = awn[0]; g.fillRect(0, 40, w, 100); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? awn[1] : awn[0]; g.fillRect(i * 32, 40, 32, 100); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 130, w, 14);
  g.fillStyle = '#2b2a2c'; g.fillRect(20, 170, w - 40, h - 190); const gl = g.createLinearGradient(0, 180, w, h); gl.addColorStop(0, '#8fb1c9'); gl.addColorStop(0.5, '#4a6478'); gl.addColorStop(1, '#6d8fa8'); g.fillStyle = gl; g.fillRect(34, 184, w - 68, h - 220);
  for (let i = 0; i < 9; i++) { g.fillStyle = `hsl(${r() * 360},50%,${40 + r() * 25}%)`; g.fillRect(50 + r() * (w - 150), 330 + r() * 90, 28 + r() * 30, 30 + r() * 40); }
  g.fillStyle = '#d8d5cc'; for (const x of [34, w / 2 - 4, w - 42]) g.fillRect(x, 184, 8, h - 220); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(34, 184); g.lineTo(240, 184); g.lineTo(80, h - 36); g.lineTo(34, h - 36); g.fill(); }); };
const texGlass = () => { const r = P.rng(90); return mkc(256, 256, (g, w, h) => { const gl = g.createLinearGradient(0, 0, w, h); gl.addColorStop(0, '#5f7f9e'); gl.addColorStop(1, '#8aa6bf'); g.fillStyle = gl; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${20 + r() * 40},${40 + r() * 50},${70 + r() * 60},${0.35 + r() * 0.4})`; g.fillRect(i * 42 + 3, j * 32 + 3, 36, 26); } g.fillStyle = '#c9d2da'; for (let j = 0; j <= 8; j++) g.fillRect(0, j * 32, w, 3); for (let i = 0; i <= 6; i++) g.fillRect(i * 42, 0, 3, h); }); };
const SKYM = [0, 1, 2].map((i) => STD(['#dfe6ee', '#cbd5df', '#e6e1d6'][i], 0.4, 0.2, { map: P.tex(texGlass()), bumpMap: null }));
const PAL = [['#c9b99a', '#9d8f78'], ['#b9654a', '#8a4632'], ['#d8d2c4', '#a9a294'], ['#8c9aa6', '#66737e'], ['#c7a65e', '#9a7f42'], ['#a98a7a', '#7d6256']];
const AWN = [['#b02a2a', '#f1ead8'], ['#1f5a8a', '#f1ead8'], ['#2c6b3d', '#f1ead8'], ['#222222', '#d9a845']];
const FLOORMAT = PAL.map((p, i) => STD('#ffffff', 0.85, 0, { map: P.tex(texFloors(60 + i, p[0], p[1])), bumpMap: null }));
const SHOPMAT = AWN.map((a, i) => STD('#ffffff', 0.7, 0, { map: P.tex(texShop(80 + i, a)) }));
const ASPH = STD('#ffffff', 0.95, 0, { map: P.tex(texAsphalt()), bumpMap: P.tex(texAsphalt()), bumpScale: 1.2 });
const WHITEP = STD('#ececea', 0.6), YELP = STD('#e8b61a', 0.6), CURB = STD('#a7a39a', 0.85), CONC = STD('#8c8a84', 0.9), RUBBER = STD('#111112', 0.95), CHROME = STD('#c9ccd0', 0.25, 0.9), SIGNRED = STD('#c0272d', 0.5), LEAF = STD('#3f7a36', 0.9), LEAF2 = STD('#58903f', 0.9), BARK = STD('#4a3626', 0.95);
const GLASSC = STD('#2d4258', 0.08, 0.6), TAILM = new THREE.MeshBasicMaterial({ color: '#b3121a' }), HEADM = new THREE.MeshBasicMaterial({ color: '#fff6dc' });
const extr = (shape, depth, bev = 0.03) => { const ge = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 18 }); ge.translate(0, 0, -depth / 2); return ge; };
{ const g = GRP(0);
  // chao: asfalto (x -9.5..1.4), calcadas, meio-fio
  const LEN = HD ? 480 : 160, ZC = HD ? -210 : -50, ZMIN = HD ? -420 : -110;
  add(tbox(11, 0.1, LEN, 4), ASPH, -4.05, 0.0, ZC, g, { cast: false });
  const PAVE = HD ? hdPaving() : MX.pave; add(tbox(14, 0.22, LEN, 3), PAVE, 8.4, 0.05, ZC, g); add(tbox(10, 0.22, LEN, 3), PAVE, -14.5, 0.05, ZC, g);
  if (HD && !LIMPO) hdStreet(g, [...[-10, -24, -38, -52, -66].map((z) => [6.6, z]), ...[6, -10, -24, -38, -52, -66].map((z) => [-12.2, z - 5])]);
  add(tbox(0.22, 0.26, LEN, 1), CURB, 1.5, 0.06, ZC, g); add(tbox(0.22, 0.26, LEN, 1), CURB, -9.6, 0.06, ZC, g);
  add(tbox(240, 0.1, LEN, 6), STD('#6d7f58', 1), 0, -0.1, ZC, g, { cast: false });
  for (let z = 12; z > ZMIN; z -= 6) for (const x of [-6.75, -1.35]) add(box(0.14, 0.012, 2.6), WHITEP, x, 0.058, z, g, { cast: false });
  add(box(0.12, 0.012, LEN), YELP, -4.12, 0.058, ZC, g, { cast: false }); add(box(0.12, 0.012, LEN), YELP, -3.98, 0.058, ZC, g, { cast: false });
  for (let i = 0; i < 11; i++) add(box(0.5, 0.014, 3.2), WHITEP, -9.0 + i * 0.98, 0.06, 4.0, g, { cast: false });
  add(box(5.4, 0.014, 0.4), WHITEP, -1.3, 0.06, 1.8, g, { cast: false });
  for (const [x, z] of LIMPO || HD ? [] : [[-3.3, -7], [-8, 9], [0.4, -21]]) add(cyl(0.38, 0.38, 0.02, 20), STD('#26272a', 0.5, 0.6), x, 0.06, z, g, { cast: false });
  // predios
  const bld = (x, z, w, d, h, i, side) => { if (LIMPO) return; const shop = 4.4, fl = 3.2, n = Math.max(1, Math.round((h - shop) / fl)), hh = n * fl; const sx = side;
    if (HD && z > -90) { const face = x - sx * d / 2, dir = sx > 0 ? 1 : -1, z0 = z - dir * w / 2;
      for (let fy = 0; fy < n; fy++) for (let k = 0; (k + 0.76) * 3.2 < w; k++) { const wz = z0 + dir * (k + 0.5) * 3.2, by = shop + fy * 3.2;
        add(tbox(0.28, 0.1, 1.98, 1), CURB, face - sx * 0.1, by + 0.5, wz, g); add(tbox(0.2, 0.16, 1.98, 1), CURB, face - sx * 0.07, by + 2.88, wz, g);
        for (const e of [-0.9, 0.9]) add(tbox(0.12, 2.2, 0.1, 1), CURB, face - sx * 0.04, by + 1.7, wz + e, g); } }
    add(tbox(d, shop, w, 4), SHOPMAT[i % 4], x, shop / 2, z, g); add(tbox(d, hh, w, 3.2), FLOORMAT[i % 6], x, shop + hh / 2, z, g); add(tbox(d + 0.5, 0.5, w + 0.5, 1), CURB, x, shop + hh + 0.25, z, g);
    add(tbox(d + 0.7, 0.3, w + 0.7, 1), CURB, x, shop + 0.05, z, g);
    for (let k = 0; k < Math.floor(w / 4); k++) add(box(0.9, 0.08, 1.1), IRON, x - sx * (d / 2 + 0.3), shop + 1.1, z - w / 2 + 2 + k * 4, g); };
  let zz = 12; let bi = 0; const hs = [14, 19, 11, 24, 16, 13, 21, 15, 18, 12, 23, 17, 14, 20, 16, 12, 22, 15, 18, 13];
  while (zz > ZMIN) { const w = 9 + (bi * 7 % 5), h = hs[bi % hs.length]; bld(22.5 + (bi % 2) * 0.6, zz - w / 2, w, 14, h, bi, 1); zz -= w + 0.4; bi++; }
  zz = 12; bi = 3; while (zz > ZMIN) { const w = 10 + (bi * 5 % 4), h = hs[(bi * 3) % hs.length]; bld(-24.5 - (bi % 2) * 0.6, zz - w / 2, w, 14, h, bi, -1); zz -= w + 0.4; bi++; }
  // horizonte: predios ao longe

  if (LIMPO) hdCampo(g, BARK, leafyTree); else if (HD) hdTowers(g); else for (let i = 0; i < 14; i++) { const w = 12 + (i * 5 % 9), h = 28 + (i * 13 % 40); add(tbox(w, h, 12, 8), SKYM[i % 3], -70 + i * 10.5, h / 2, -128 - (i % 3) * 14, g); }
  // arvores
  const tree = (x, z, s = 1) => { if (HD) return leafyTree(g, BARK, x, z, s, Math.abs(Math.round(x * 7 + z * 13)) + 1); add(cyl(0.16 * s, 0.24 * s, 3.2 * s, 8), BARK, x, 1.6 * s, z, g); for (const [dx, dy, dz, r, mm] of [[0, 4.2, 0, 1.9, LEAF], [1.1, 3.7, 0.4, 1.4, LEAF2], [-1.1, 3.8, -0.3, 1.5, LEAF], [0.2, 5.3, 0.3, 1.3, LEAF2], [-0.3, 3.5, 1.2, 1.2, LEAF]]) add(new THREE.IcosahedronGeometry(r * s, 2), mm, x + dx * s, dy * s, z + dz * s, g); };
  for (const z of HD ? [-10, -24, -38, -52, -66, -82, -98, -116, -134] : [-10, -24, -38, -52, -66]) { tree(6.6, z, 1.15); } for (const z of HD ? [6, -10, -24, -38, -52, -66, -82, -98, -116, -134] : [6, -10, -24, -38, -52, -66]) tree(-12.2, z - 5, 1.0);
  // postes de rua modernos, hidrante, lixeiras, bancos
  const lamp = (x, z, dir) => { add(cyl(0.07, 0.1, 7.4, 10), STD('#4a4d52', 0.5, 0.7), x, 3.7, z, g); const arm = add(cyl(0.05, 0.05, 2.0, 8), STD('#4a4d52', 0.5, 0.7), x + dir * 1.0, 7.3, z, g); arm.rotation.z = Math.PI / 2; add(tbox(0.9, 0.16, 0.34, 1), STD('#6a6e74', 0.4, 0.6), x + dir * 2.0, 7.25, z, g); add(tbox(0.7, 0.03, 0.26, 1), HEADM, x + dir * 2.0, 7.16, z, g, { cast: false }); };
  for (const z of LIMPO ? [] : HD ? [7, -12, -30, -48, -66, -84, -102, -120] : [7, -12, -30, -48, -66]) { lamp(1.9, z, -1); lamp(-10.3, z - 4, 1); }
  if (!LIMPO) { add(cyl(0.16, 0.2, 0.8, 10), SIGNRED, 2.6, 0.4, -0.6, g); add(cyl(0.2, 0.2, 0.12, 10), SIGNRED, 2.6, 0.84, -0.6, g); add(cyl(0.08, 0.08, 0.3, 8), SIGNRED, 2.6, 0.5, -0.4, g).rotation.x = Math.PI / 2;
  for (const z of [5, -14, -33]) { add(cyl(0.32, 0.3, 0.95, 12), STD('#2f5a3a', 0.6), 3.4, 0.55, z, g); add(cyl(0.34, 0.34, 0.08, 12), STD('#1c1d1f', 0.5), 3.4, 1.05, z, g); }
  for (const z of [-5, -20]) { add(tbox(1.8, 0.08, 0.5, 1), M.wood, 5.2, 0.5, z, g); add(tbox(1.8, 0.5, 0.06, 1), M.wood, 5.2, 0.78, z - 0.2, g); for (const sx of [-0.8, 0.8]) add(tbox(0.06, 0.5, 0.46, 1), IRON, 5.2 + sx, 0.25, z, g); }
  for (let i = 0; i < 6; i++) add(cyl(0.07, 0.07, 0.8, 8), STD('#bfc2c6', 0.4, 0.8), HD ? 1.9 : 1.2, 0.45, 8 + 1.2 * i - 12, g); }
  if (HD && !LIMPO) for (const [dx, dy, rr, hh] of [[0, 0.93, 0.13, 0.1], [0, 1.0, 0.06, 0.08], [0, 0.08, 0.25, 0.08], [0, 0.7, 0.19, 0.06]]) add(cyl(rr * 0.8, rr, hh, 14), SIGNRED, 2.6 + dx, dy, -0.6, g);
  // semaforo
  semPole = new THREE.Group(); semPole.position.set(2.4, 0, -2.2); g.add(semPole);
  const BLK = new THREE.MeshStandardMaterial({ color: '#16171a', roughness: 0.42, metalness: 0.55 }), BLK2 = new THREE.MeshStandardMaterial({ color: '#0d0e10', roughness: 0.6, metalness: 0.2 }), EDGE = new THREE.MeshStandardMaterial({ color: '#b9bcc0', roughness: 0.4, metalness: 0.6 });
  const LAMPA = new THREE.MeshBasicMaterial({ color: '#2a210a' }); window.__LAMPA = LAMPA;
  // poste e base
  add(cyl(0.085, 0.115, 6.2, 16), BLK, 0, 3.1, 0, semPole); add(cyl(0.2, 0.22, 0.07, 18), BLK, 0, 0.035, 0, semPole); add(cyl(0.14, 0.17, 0.55, 16), BLK, 0, 0.33, 0, semPole);
  for (let i = 0; i < 4; i++) { const a2 = i * Math.PI / 2 + 0.78; add(cyl(0.02, 0.02, 0.06, 6), EDGE, Math.cos(a2) * 0.17, 0.095, Math.sin(a2) * 0.17, semPole); }
  add(new THREE.SphereGeometry(0.1, 12, 8), BLK, 0, 6.2, 0, semPole);
  // braco em balanco sobre a rua
  const armG = add(cyl(0.055, 0.075, 4.6, 12), BLK, -2.3, 5.75, 0, semPole); armG.rotation.z = Math.PI / 2 + 0.03;
  const brace = add(cyl(0.03, 0.03, 1.7, 8), BLK, -0.75, 5.1, 0, semPole); brace.rotation.z = Math.PI / 2 - 0.88 + Math.PI / 2 * 0; brace.rotation.z = -0.82;
  const head = (par, x, y, z, ry = 0, big = 1) => { const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = ry; h.scale.setScalar(big); par.add(h);
    add(tbox(0.36, 1.02, 0.26, 1), BLK, 0, 0, 0, h); add(tbox(0.4, 1.06, 0.03, 1), EDGE, 0, 0, -0.14, h);
    [[0.31, LAMPR], [0, LAMPA], [-0.31, LAMPG]].forEach(([ly, mat]) => { add(cyl(0.125, 0.125, 0.02, 20), BLK2, 0, ly, 0.135, h).rotation.x = Math.PI / 2; add(cyl(0.1, 0.1, 0.02, 20), mat, 0, ly, 0.15, h, { cast: false }).rotation.x = Math.PI / 2;
      const vis = add(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 16, 1, true, -Math.PI / 2, Math.PI), BLK, 0, ly + 0.02, 0.24, h); vis.rotation.x = 0; vis.rotation.y = Math.PI / 2 * 0; vis.scale.set(1, 1, 1); vis.rotation.z = 0; vis.position.y = ly; vis.rotation.x = Math.PI / 2; vis.rotation.y = 0; });
    return h; };
  semLantern = new THREE.Group(); semPole.add(semLantern);
  head(semLantern, -1.3, 5.35, 0.02); head(semLantern, -3.1, 5.35, 0.02); // dois cabecotes no braco
  head(semLantern, 0.26, 2.55, 0.04, 0, 1.15); add(tbox(0.14, 0.05, 0.08, 1), BLK, 0.1, 2.55, 0.0, semLantern); // cabecote no poste
  const hb = new THREE.Group(); semLantern.add(hb);
  // armario do controlador
  add(tbox(0.55, 1.2, 0.38, 1), new THREE.MeshStandardMaterial({ color: '#7d8186', roughness: 0.6, metalness: 0.3 }), -0.5, 0.6, 0.1, semPole); add(tbox(0.4, 0.9, 0.02, 1), BLK2, -0.5, 0.62, 0.3, semPole);
  semArmL = new THREE.Group(); semArmR = new THREE.Group(); semLever = new THREE.Group(); semPole.add(semArmL, semArmR, semLever);

  // sedã novo (carro.js)
  const mkCar = makeCarKit(renderer);
  const car = (x, z, face, colr, kind) => { const c = mkCar(colr, kind); c.position.set(x, 0.06, z); c.rotation.y = face > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(c); return c; };
  const TX = '#f2b80f';
  car(0.0, -4.5, 1, TX, 'taxi'); car(0.0, -10.5, 1, '#1f3f8f'); car(0.0, -16.5, 1, '#a3141c'); car(0.0, -23, 1, '#e8e8ea');
  car(-2.7, -7.2, 1, '#e8e8ea'); car(-2.7, -13.5, 1, '#16171a'); car(-2.7, -20, 1, '#a8adb3');
  car(-5.4, -3.0, -1, '#a8adb3'); car(-5.4, -12, -1, '#1f5a3a'); car(-8.1, -6.0, -1, '#a3141c'); car(-8.1, -17, -1, '#e8e8ea');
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
  real: { value: REAL ? 1 : 0 }, t: { value: 0 }, sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, real, t; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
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
    c = mix(c, vec3(.012,.01,.014), e * (real > .5 ? .2 : 1.));
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    if (real > .5) { vec3 x = max(c, 0.); c = clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.);
      float gr = fract(sin(dot(vUv*res + t, vec2(12.9898,78.233)))*43758.5453); c += (gr-.5)*.028; }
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
const RLIGHT = {
  day: { az: 125, el: 30, sky: '#9fc0e6', ground: '#7c7566', hemi: 0.95, sun: '#fff0d4', sunI: 3.0, fog: '#cddbe8', fogNear: 60, fogFar: 520, skyTop: '#4a82c6', skyHor: '#cfe1f0', sat: 1.12, gain: '#fff8ee', vig: 0.26, shadowExt: 34 },
  dusk: { az: 28, el: 9, sky: '#8a86a8', ground: '#4a3a34', hemi: 0.8, sun: '#ff8f4f', sunI: 2.8, fog: '#c88a66', fogNear: 25, fogFar: 200, skyTop: '#3c4478', skyHor: '#e08a52', sat: 1.0, gain: '#fff0e0', vig: 0.4, shadowExt: 26 },
  night: { az: 200, el: 30, sky: '#3a4a8a', ground: '#1a1a2a', hemi: 1.0, sun: '#8fa3e8', sunI: 1.5, fog: '#141a38', fogNear: 15, fogFar: 130, skyTop: '#070a20', skyHor: '#1c2650', sat: 0.95, vig: 0.46, shadowExt: 26 },
};
const realLight = (n) => ({ waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', ...RLIGHT[n], name: n });
const PLS = [[0.9, 5.0, -1.4], [5.6, 3.6, 2], [-5.6, 3.6, -8], [5.6, 3.6, -8]].map((p) => { const l = new THREE.PointLight('#ffb060', 0, 16, 2); l.position.set(...p); scene.add(l); return l; });
function applyLight(L, f) {
  const pi = L.name === 'night' ? 1 : L.name === 'dusk' ? 0.4 : 0; PLS.forEach((l, i) => { l.intensity = REAL ? pi * (i === 0 ? 14 : 12) : 0; });
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi * KL * (HD ? 0.62 : 1);
  sun.color.set(L.sun); sun.intensity = L.sunI * KL * (HD ? 0.82 : 1);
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
  { const s = S.sem || {}; const ar = s.arm || 0, bm = s.boom || 0;
    semArmL.rotation.z = -ar * 0.9 + bm * 1.1; semArmR.rotation.z = ar * 0.9 - bm * 1.1;
    semLever.rotation.x = ar * 0.8; semLantern.visible = bm < 0.5; semPole.rotation.z = bm * 0.08;
    LAMPR.color.set(s.lamp > 0 && s.red ? '#ff3b2b' : '#2e0e0c'); LAMPG.color.set(s.lamp > 0 && !s.red ? '#37ff7a' : '#0c2a14'); window.__LAMPA.color.set(s.lamp > 0 && s.gas ? '#ffb020' : '#2a210a'); }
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
  const S = shotAt(f), L = REAL ? realLight(S.light) : lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  for (const c of clouds) { c.quaternion.copy(camera.quaternion); c.visible = !REAL; }
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = REAL ? 1.8 : 2.5; inkU.t.value = f * 0.37; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
if (HD) {
  scene.environment = skyEnv(renderer);
  const env = (m, k) => { m.envMapIntensity = k; m.needsUpdate = true; };
  const relevo = (m, k, n) => { if (!m || !m.map) return; m.bumpMap = null; m.normalMap = normalFrom(m.map, k); m.normalScale.set(n, n); m.needsUpdate = true; };
  scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial) env(m, m.metalness > 0.4 ? 0.9 : 0.3); });
  for (const m of FLOORMAT) { relevo(m, 3, 1); Object.assign(m, glassMaps([[120, 70, 130, 330], [260, 70, 130, 330]])); m.roughness = 1; m.metalness = 1; env(m, 0.75); }
  for (const m of SHOPMAT) { relevo(m, 2, 0.6); Object.assign(m, glassMaps([[34, 184, 444, 292]])); m.roughness = 1; m.metalness = 1; env(m, 0.7); }
  relevo(ASPH, 4, 0.9); ASPH.roughness = 0.72; env(ASPH, 0.35);
  relevo(M.wood, 2, 0.5);
  env(GLASSC, 1.2); env(CHROME, 1.2);
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 3; if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
}
window.TOTAL = TOTAL;
window.ready = true;
