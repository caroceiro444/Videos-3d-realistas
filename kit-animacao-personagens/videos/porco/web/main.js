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
// ===================== San Juan Island (Pig War) =====================
const SEAm = toon({ color: '#5ab0da' }), SAND = toon({ color: '#dccb9c' }), TENT1 = toon({ color: '#d9cfae' }), TENT2 = toon({ color: '#ece6d4' }), CANV = toon({ color: '#e9e2cc' });
const FIR = toon({ color: '#2f6a43' }), FIR2 = toon({ color: '#3b7a4a' }), CAB = toon({ color: '#7dbb4d' }), CAB2 = toon({ color: '#5a9a3a' }), SOIL = toon({ color: '#6b4a32' }), SPOT = toon({ color: '#a8a060' });
const BARREL = toon({ color: '#3a3d44' }), HULL = toon({ color: '#5a3a26' }), HULL2 = toon({ color: '#2f2a2a' }), SAIL = toon({ color: '#f2ede0' }), ROOF2 = toon({ color: '#8a3b2e' });
const flagTex = (draw, w = 256, h = 160) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), 0, 0, w, h); return P.tex(c); };
const flagMat = (draw) => new THREE.MeshToonMaterial({ gradientMap: grad, map: flagTex(draw), side: THREE.DoubleSide });
const FL = { us: flagMat(T.drawUS), uk: flagMat(T.drawUK), de: flagMat(T.drawDE) };
const flags = [];
const flag = (kind, x, y, z, w = 2.4, h = 1.5, parent = world) => { const fm = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 10, 4), FL[kind]); fm.position.set(x, y, z); fm.castShadow = true; fm.userData.base = fm.geometry.attributes.position.array.slice(); fm.userData.w = w; parent.add(fm); flags.push(fm); return fm; };
const pole = (kind, x, z, h = 6.5, w = 2.6, parent = world) => { add(cyl(0.07, 0.09, h, 8), M.wood, x, h / 2, z, parent); add(new THREE.SphereGeometry(0.14, 8, 6), MX.gold, x, h + 0.05, z, parent); return flag(kind, x + w / 2 + (w < 0 ? -0.07 : 0.07), h - Math.abs(w) * 0.31, z, Math.abs(w), Math.abs(w) * 0.625, parent); };
const flat = (w, d, mat, x, z, t = 4, y = 0.02) => add(tbox(w, 0.04, d, t), mat, x, y, z, world, { cast: false });
// ground + sea
add(tbox(2600, 1, 2600, 12), MX.grass2, 0, -0.5, 0, world, { cast: false });
add(tbox(2600, 0.14, 8, 6), SAND, 0, 0.03, -38, world, { cast: false });
add(tbox(2600, 0.1, 1300, 30), SEAm, 0, 0.06, -690, world, { cast: false });
flat(3.2, 52, MX.mud, 0, 8, 4, 0.025);      // dirt track between the camps

// ---- garden ----
const gz0 = -5.2, gz1 = -0.8, gx = 3.7;
add(tbox(gx * 2, 0.06, gz1 - gz0 + 0.4, 3), SOIL, 0, 0.03, (gz0 + gz1) / 2, world, { cast: false });
for (let r = 0; r < 2; r++) { add(tbox(gx * 2 - 1, 0.22, 0.55, 2), SOIL, 0, 0.11, gz0 + 0.7 + r * 1.0, world, { cast: false });
  for (let i = 0; i < 8; i++) { const x = -gx + 0.9 + i * ((gx * 2 - 1.8) / 7), z = gz0 + 0.7 + r * 1.0;
    if (r % 2 === 0) { add(new THREE.SphereGeometry(0.3, 10, 8), CAB, x, 0.36, z, world); add(new THREE.SphereGeometry(0.34, 10, 6, 0, 6.3, 0, 1.2), CAB2, x, 0.34, z, world); }
    else { add(new THREE.SphereGeometry(0.22, 8, 6), SPOT, x, 0.3, z, world).scale.y = 0.6; add(new THREE.ConeGeometry(0.2, 0.5, 5), M.bush, x, 0.45, z, world); } } }
for (let i = 0; i <= 14; i++) { const x = -gx + i * gx * 2 / 14; add(tbox(0.12, 0.5, 0.12, 1), M.wood, x, 0.25, gz1 + 0.2, world); add(tbox(0.12, 0.95, 0.12, 1), M.wood, x, 0.47, gz0 - 0.2, world); }
for (const y of [0.35, 0.72]) { if (y < 0.5) add(tbox(gx * 2, 0.07, 0.07, 1), M.wood, 0, 0.42, gz1 + 0.2, world); add(tbox(gx * 2, 0.07, 0.07, 1), M.wood, 0, y, gz0 - 0.2, world); for (const sx of [-1, 1]) add(tbox(0.07, 0.07, gz1 - gz0 + 0.4, 1), M.wood, sx * gx, y, (gz0 + gz1) / 2, world); }
for (let i = 1; i < 5; i++) for (const sx of [-1, 1]) add(tbox(0.12, 0.95, 0.12, 1), M.wood, sx * gx, 0.47, gz0 - 0.2 + i * (gz1 - gz0 + 0.4) / 5, world);
// farmhouse
{ const hg = new THREE.Group(); hg.position.set(-8.5, 0, -9.5); hg.rotation.y = 0.25; world.add(hg);
  add(tbox(6.2, 3.1, 4.2, 3), MX.cream, 0, 1.55, 0, hg);
  const sh = new THREE.Shape(); sh.moveTo(-3.5, 0); sh.lineTo(3.5, 0); sh.lineTo(0, 2.2); sh.closePath();
  const rg = add(new THREE.ExtrudeGeometry(sh, { depth: 4.8, bevelEnabled: false }), ROOF2, 0, 3.1, -2.4, hg);
  add(tbox(0.7, 2.0, 0.3, 1), M.door, -1.2, 1.0, 2.15, hg); for (const wx of [0.8, 2.0]) { add(tbox(0.8, 0.9, 0.2, 1), MX.glass, wx, 1.7, 2.12, hg, { cast: false }); add(tbox(0.95, 0.12, 0.28, 1), M.wood, wx, 1.2, 2.15, hg); }
  add(tbox(0.7, 1.6, 0.7, 1), M.stone, 2.2, 3.9, -0.8, hg); }
// camps
const tent = (x, z, ry, mat, h = 2.1, w = 3.2, d = 3.6) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g);
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, h); sh.closePath();
  add(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), mat, 0, 0, -d / 2, g); add(tbox(0.9, 1.3, 0.12, 1), MX.dark, 0, 0.65, d / 2 + 0.01, g, { cast: false }); return g; };
const cannon = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g);
  add(tbox(1.5, 0.35, 0.9, 1), M.wood, 0, 0.75, 0, g); const bar = add(cyl(0.28, 0.36, 2.6, 12), BARREL, 0.5, 1.1, 0, g); bar.rotation.z = Math.PI / 2 - 0.1;
  for (const sz of [-1, 1]) { const w = add(cyl(0.65, 0.65, 0.18, 14), M.wood, -0.1, 0.65, sz * 0.55, g); w.rotation.x = Math.PI / 2; } return g; };
const crate = (x, z, s = 0.9) => add(tbox(s, s, s, 1), MX.crate, x, s / 2, z, world);
// US camp (left)
tent(-13.5, 4.5, 0.5, TENT1); tent(-15.5, 9.5, 0.2, TENT2); tent(-11.5, 11.5, 0.9, TENT1); pole('us', -6.2, 1.4, 7.5, 3.2);
cannon(-10.5, -2.0, 0.35); crate(-12.6, 2.2); crate(-11.6, 2.9, 0.7); crate(-17, 6.5);
// British camp (right)
tent(13.5, 4.5, -0.5, TENT2); tent(15.5, 9.5, -0.2, CANV); tent(11.5, 11.5, -0.9, TENT2); pole('uk', 6.2, 1.4, 7.5, -3.2);
cannon(10.5, -2.0, Math.PI - 0.35); crate(12.6, 2.2); crate(11.6, 2.9, 0.7); crate(17, 6.5);
// border marker (dashed line through the garden)
for (let i = 0; i < 26; i++) add(tbox(0.1, 0.03, 0.55, 1), MX.paper, 0, 0.05, -34 + i * 2.6, world, { cast: false });
// sign
{ const sgg = new THREE.Group(); world.add(sgg); add(cyl(0.1, 0.1, 2.4, 8), M.wood, -1.7, 1.2, 15.5, sgg); add(cyl(0.1, 0.1, 2.4, 8), M.wood, 1.7, 1.2, 15.5, sgg); window.__sgg = sgg;
  const signG = window.__signG = new THREE.Group(); world.add(signG); const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.5), lbl([PT ? 'ILHAS' : 'ISLANDS', 'SAN JUAN'], 1024, 350, '#7a5434', '#fff6dc', { border: '#3a2414', bw: 22 })); sg.position.set(0, 1.9, 15.64); sg.castShadow = true; signG.add(sg); }
// ---- trees ----
const fir = (x, z, h = 6) => { const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g); add(cyl(0.2, 0.3, 1.2, 6), M.trunk, 0, 0.6, 0, g);
  for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(1.9 - i * 0.38, h / 3.0, 9), i % 2 ? FIR2 : FIR, 0, 1.4 + i * h * 0.22, 0, g); return g; };
{ const rt = P.rng(51);
  for (let i = 0; i < 60; i++) { const x = (rt() < 0.5 ? -1 : 1) * (20 + rt() * 60), z = -20 + rt() * 70; fir(x, z, 5 + rt() * 4); }
  for (let i = 0; i < 26; i++) { const x = -60 + rt() * 120, z = -20 - rt() * 14; if (Math.abs(x + 8.5) < 9) continue; fir(x, z, 5 + rt() * 3); }
  for (let i = 0; i < 40; i++) { const x = -90 + rt() * 180, z = 45 + rt() * 50; fir(x, z, 6 + rt() * 4); }
  for (let i = 0; i < 9; i++) { const x = -420 + i * 105 + rt() * 40, z = -170 - rt() * 220; const hh = add(new THREE.SphereGeometry(40 + rt() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, x, -6, z, world, { cast: false }); hh.scale.y = 0.38; hh.scale.z = 1.3; }
  for (let i = 0; i < 14; i++) { const a = Math.PI + (rt() - 0.5) * 2.4, d = 90 + rt() * 160; const hx = Math.cos(a) * d * 2.2, hz = 90 + Math.abs(Math.sin(a)) * d; const h = add(new THREE.SphereGeometry(40 + rt() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, hx, -10, hz, world, { cast: false }); h.scale.y = 0.5; }
  const g = new THREE.Group(); g.position.set(-180, -5, -950); world.add(g); add(new THREE.ConeGeometry(300, 190, 14), M.mount, 0, 95, 0, g, { cast: false }); add(new THREE.ConeGeometry(70, 50, 14), M.snow, 0, 165, 0, g, { cast: false });
  const g2 = new THREE.Group(); g2.position.set(300, -5, -820); world.add(g2); add(new THREE.ConeGeometry(240, 120, 10), M.mount, 0, 60, 0, g2, { cast: false }); }
// victory pole (final shot)
const vp = new THREE.Group(); vp.position.set(0, 0, 4.0); vp.visible = false; world.add(vp);
add(cyl(0.09, 0.12, 6.6, 8), M.wood, 0, 3.3, 0, vp); add(new THREE.SphereGeometry(0.2, 8, 6), MX.gold, 0, 6.7, 0, vp);
const vpFlag = flag('us', 1.7, 2, 0, 3.2, 2.0, vp);
// ---- warships in the bay ----
const ships = [];
{ const spots = [[-17, -52, 0.1], [-8, -62, -0.04], [1, -50, 0.06], [10, -60, -0.08], [19, -52, 0.04]];
  spots.forEach(([x, z, ry], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g); const sc = 1.0; g.userData = { x, z };
    add(tbox(12, 2.0, 3.4, 4), HULL, 0, 1.0, 0, g); add(tbox(12.2, 0.4, 3.6, 2), HULL2, 0, 1.9, 0, g); const bow = add(new THREE.ConeGeometry(1.7, 3.2, 4), HULL, 7.5, 1.0, 0, g); bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4;
    for (let k = 0; k < 4; k++) add(box(0.5, 0.5, 0.12), MX.dark, -4 + k * 2.6, 1.3, 1.73, g, { cast: false });
    for (const mx of [-3.6, 0.2, 4]) { add(cyl(0.16, 0.2, 12, 6), M.wood, mx, 8, 0, g); add(tbox(0.12, 4.2, 4.6, 1), SAIL, mx + 0.2, 8.2, 0, g); add(tbox(0.12, 3.0, 3.4, 1), SAIL, mx + 0.2, 4.0, 0, g); }
    flag('uk', 4 + 1.0, 14.2, 0, 2.0, 1.2, g); ships.push(g); }); }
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
// ---- the arbitrator's study (far east of the island) ----
const SX = 300;
{ const sg = new THREE.Group(); sg.position.set(SX, 0, 0); world.add(sg);
  add(tbox(22, 0.2, 16, 3), MX.floor, 0, 0.1, 0, sg, { cast: false });
  add(tbox(22, 9, 0.4, 6), M.plaster2, 0, 4.5, -7, sg); add(tbox(22, 1.4, 0.5, 6), M.beam, 0, 0.8, -6.9, sg); add(tbox(22, 0.4, 0.6, 3), M.marbleTop, 0, 8.9, -6.8, sg);
  add(tbox(0.4, 9, 14, 6), M.plaster2, -11, 4.5, 0, sg); add(tbox(0.4, 9, 14, 6), M.plaster2, 11, 4.5, 0, sg);
  const rug = add(tbox(9, 0.05, 6, 3), toon({ color: '#7a2b34' }), 0, 0.22, 1.5, sg, { cast: false });
  add(tbox(5.6, 0.18, 2.0, 2), M.beam, 0, 1.05, -0.2, sg); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(tbox(0.2, 1.0, 0.2, 1), M.beam, sx * 2.6, 0.55, -0.2 + sz * 0.8, sg);
  add(tbox(5.4, 0.9, 0.12, 1), M.wood, 0, 0.62, 0.78, sg);
  add(tbox(0.9, 0.06, 0.7, 1), MX.paper, -1.4, 1.17, -0.1, sg); add(tbox(0.8, 0.12, 0.6, 1), MX.paper, 1.5, 1.2, -0.2, sg);
  const mc = document.createElement('canvas'); mc.width = 768; mc.height = 512; { const g = mc.getContext('2d'); T.drawMap(g, 768, 512); g.strokeStyle = '#3a2414'; g.lineWidth = 26; g.strokeRect(0, 0, 768, 512); }
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.2), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(mc) })); mp.position.set(0, 5.2, -6.72); sg.add(mp);
  add(cyl(0.05, 0.05, 3.4, 6), M.wood, -6.6, 1.7, -4.2, sg); flag('de', -5.6, 3.0, -4.2, 2.0, 1.2, sg);
  for (const sx of [-1, 1]) { add(tbox(1.6, 6.0, 0.4, 2), toon({ color: '#6a2a3a' }), sx * 8.5, 4.2, -6.6, sg); }
}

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
  const sh = S.ships || [0, 0, 0, 0, 0];
  ships.forEach((g, i) => { const k = sh[i] || 0; g.visible = k > 0.01; const sc = Math.max(0.001, k) * 0.62; g.scale.set(sc, sc, sc); g.position.y = Math.sin(f * 0.07 + i * 1.7) * 0.06; });
  vp.visible = (S.vp ?? -1) >= 0; if (vp.visible) vpFlag.position.y = 1.4 + S.vp * 3.6;
  window.__signG.visible = !!S.sign; window.__sgg.visible = !!S.sign;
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
