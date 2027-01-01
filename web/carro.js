// Sedã elétrico inspirado nas proporções do BYD Seal (4,8 x 1,88 x 1,46 m). +x = frente.
import * as THREE from './lib/three.module.js';
const lerpK = (K, x) => { // interpolação suave (Catmull-Rom) em tabela [x, valor]
  let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++;
  const p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(K.length - 1, i + 2)];
  const h = p2[0] - p1[0], t = Math.min(1, Math.max(0, (x - p1[0]) / h));
  const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * h, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
};
const WX = [-1.46, 1.46], WR = 0.355, AR = 0.41, XE = 2.40;
const BELT = [[-2.40, 0.90], [-2.28, 0.99], [-1.9, 1.025], [-1.2, 1.0], [0, 0.955], [0.8, 0.935], [1.4, 0.885], [1.9, 0.81], [2.2, 0.735], [2.40, 0.64]];
const HALF = [[-2.40, 0.74], [-2.2, 0.85], [-1.7, 0.925], [-0.8, 0.93], [0.4, 0.93], [1.4, 0.93], [1.9, 0.89], [2.2, 0.82], [2.40, 0.68]];
const BOT = [[-2.40, 0.42], [-2.2, 0.30], [-1.9, 0.23], [0, 0.20], [1.9, 0.22], [2.2, 0.25], [2.40, 0.30]];
const ROOF = [[-1.80, 1.01], [-1.35, 1.21], [-0.8, 1.39], [-0.2, 1.465], [0.25, 1.445], [0.7, 1.29], [1.28, 0.915]];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// arredondamento das pontas (bico e traseira)
const endK = (x) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (Math.abs(x) - (XE - 0.13)) / 0.13), 2)));
function sec(x) {
  const k = endK(x); let yt = lerpK(BELT, x), yb = lerpK(BOT, x), w = lerpK(HALF, x) - 0.09 * (1 - k);
  yt -= 0.07 * (1 - k); yb += 0.05 * (1 - k);
  for (const wx of WX) { const d = Math.abs(x - wx); if (d < AR) yb = Math.max(yb, WR + Math.sqrt(AR * AR - d * d)); }
  const r = Math.min(0.085, Math.max(0.02, (yt - yb) * 0.6)), ys = yt - r;
  return { yt, yb, w, r, ys };
}
/** meia-largura da lateral em (x, y): função contínua, sem dobras */
const sideZ = (x, y, c = sec(x)) => { const h = Math.min(1, Math.max(0, (y - 0.2) / (c.yt - 0.2)));
  let z = c.w * (0.945 + 0.055 * Math.sin(Math.PI * Math.min(1, h * 0.95)));
  z += 0.008 * Math.exp(-Math.pow((y - (c.yt - 0.19)) / 0.07, 2)) * (1 - smooth(1.5, 2.0, Math.abs(x))); // vinco suave nas portas
  return z; };
/** ponto da seção: t 0..0.15 fundo, 0.15..0.65 lateral, 0.65..0.78 ombro, 0.78..1 capô/teto */
function P(x, t) {
  const c = sec(x);
  if (t <= 0.15) return [sideZ(x, c.yb, c) * 0.97 * (t / 0.15), c.yb];
  if (t <= 0.65) { const u = (t - 0.15) / 0.5, y = c.yb + (c.ys - c.yb) * u; return [sideZ(x, y, c) * (0.97 + 0.03 * smooth(c.yb, c.yb + 0.08, y)), y]; }
  const z0 = sideZ(x, c.ys, c), zt = z0 - c.r * 1.25;
  if (t <= 0.78) { const a = (t - 0.65) / 0.13 * Math.PI / 2; return [zt + (z0 - zt) * Math.cos(a), c.ys + c.r * Math.sin(a)]; }
  const u = 1 - (t - 0.78) / 0.22; return [zt * u, c.yt + 0.045 * (1 - u * u) * endK(x)];
}
export function surf(x, t, sd = 1, off = 0) {
  const [z, y] = P(x, t), p = new THREE.Vector3(x, y, sd * z);
  if (off) { const [z1, y1] = P(x, Math.min(1, t + 0.004)), [z0, y0] = P(x, Math.max(0, t - 0.004)), e = 0.004;
    const [za, ya] = P(Math.min(XE, x + e), t), [zb, yb] = P(Math.max(-XE, x - e), t);
    const dt = new THREE.Vector3(0, y1 - y0, z1 - z0), dx = new THREE.Vector3(2 * e, ya - yb, za - zb), n = dx.cross(dt).normalize();
    if (n.z * 1 + n.y * 0.5 < 0) n.negate(); p.addScaledVector(new THREE.Vector3(n.x, n.y, n.z * sd), off); }
  return p;
}
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function grid(rows, matOf) { // malha indexada; matOf(i,j) escolhe o material de cada célula
  const n = rows[0].length, pos = rows.flatMap((r) => r.flatMap((p) => [p.x, p.y, p.z])), by = [];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, m = matOf(i, j); (by[m] || (by[m] = [])).push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  let idx = []; for (let m = 0; m < by.length; m++) { const l = by[m] || []; g.addGroup(idx.length, l.length, m); idx = idx.concat(l); }
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// seção completa: lado direito (baixo -> topo) + lado esquerdo (topo -> baixo)
const TS = [...range(0, 0.15, 4), ...range(0.15, 0.65, 26).slice(1), ...range(0.65, 0.78, 8).slice(1), ...range(0.78, 1, 10).slice(1)];
const full = (f) => [...TS.map((t) => f(t, 1)), ...TS.slice(0, -1).reverse().map((t) => f(t, -1))];
const XS = (() => { const s = new Set(range(-XE, XE, 320)); for (const e of [-1, 1]) for (const d of [0.002, 0.008, 0.02, 0.04, 0.07]) s.add(e * (XE - d));
  for (const wx of WX) for (const a of range(0, Math.PI, 60)) s.add(wx + Math.cos(a) * AR); return [...s].sort((a, b) => a - b).filter((x, i, l) => i === 0 || i === l.length - 1 || (x - l[i - 1] > 0.0018 && l[l.length - 1] - x > 0.0018)); })();
function bodyGeo() {
  const rows = XS.map((x) => full((t, sd) => surf(x, t, sd))), n = rows[0].length;
  const g = grid(rows, (i, j) => (Math.min(j, n - 2 - j) < 4 ? 1 : 0));
  // normais da lateral calculadas pela própria função da superfície: reflexo liso, sem rugas
  const nr = g.attributes.normal, v = new THREE.Vector3(), e = 0.01;
  XS.forEach((x, i) => rows[i].forEach((p, j) => { const tj = Math.min(j, n - 1 - j), t = TS[tj]; if (t <= 0.17) return;
    const sd = j < TS.length ? 1 : -1, x0 = Math.max(-XE, x - e), x1 = Math.min(XE, x + e);
    if (t > 0.62) { // ombro e capô: derivadas exatas da superfície
      const dt = surf(x, Math.min(1, t + 0.004), 1).sub(surf(x, t - 0.004, 1)), dx = surf(x1, t, 1).sub(surf(x0, t, 1));
      v.crossVectors(dx, dt).normalize(); if (v.y + v.z < 0) v.negate(); if (t > 0.999) v.z = 0; v.normalize(); nr.setXYZ(i * n + j, v.x, v.y, sd * v.z); return; }
    v.set(-(sideZ(x1, p.y) - sideZ(x0, p.y)) / (x1 - x0), -(sideZ(x, p.y + e) - sideZ(x, p.y - e)) / (2 * e), 1).normalize(); nr.setXYZ(i * n + j, v.x, v.y, sd * v.z); }));
  return g;
}
function capGeo(x) { // tampa do bico / da traseira
  const r = full((t, sd) => surf(x, t, sd)), c = sec(x), ctr = new THREE.Vector3(x + Math.sign(x) * 0.035, (c.yt + c.yb) / 2, 0), pos = [];
  const ring = (k) => r.map((p) => new THREE.Vector3(x + Math.sign(x) * 0.035 * (1 - k * k), ctr.y + (p.y - ctr.y) * k, p.z * k));
  return grid([1, 0.92, 0.75, 0.5, 0.25, 0.001].map(ring), () => 0);
}
// cabine: vidros, colunas e teto numa única peça lisa
const CU = [...range(0, 0.62, 16), ...range(0.62, 0.74, 6).slice(1), ...range(0.74, 1, 10).slice(1)];
function cab(x, u) {
  const c = sec(x), yb = c.yt - 0.012, yr = Math.max(yb + 0.006, lerpK(ROOF, x)), H = yr - yb, k = Math.min(1, H / 0.45);
  const wb = (sideZ(x, c.ys, c) - c.r * 1.25) - 0.012, wt = wb * (1 - 0.22 * k), r = 0.09 * k;
  if (u <= 0.62) { const v = u / 0.62; return [wb + (wt - wb) * v + 0.02 * Math.sin(Math.PI * v) * k, yb + (H - r) * v]; }
  const zt = wt - r; if (u <= 0.74) { const a = (u - 0.62) / 0.12 * Math.PI / 2; return [zt + r * Math.cos(a), yr - r + r * Math.sin(a)]; }
  const q = 1 - (u - 0.74) / 0.26; return [zt * q, yr + 0.03 * (1 - q * q) * k];
}
const cabPt = (x, u, sd, off = 0) => { const [z, y] = cab(x, u); return new THREE.Vector3(x, y + (u > 0.7 ? off : 0), sd * (z + off)); };
function cabGeo() {
  const xs = range(-1.80, 1.28, 260), us = [...CU, ...CU.slice(0, -1).reverse()];
  const rows = xs.map((x) => [...CU.map((u) => cabPt(x, u, 1)), ...CU.slice(0, -1).reverse().map((u) => cabPt(x, u, -1))]);
  return grid(rows, (i, j) => { const x = (xs[i] + xs[i + 1]) / 2, u = (us[j] + us[j + 1]) / 2;
    if (u > 0.665 && u < 0.755) return 0;                       // colunas A/C e calha do teto
    if (u <= 0.665) { if (x < -1.24 || x > 1.04) return 0; if (x > -0.10 && x < -0.01) return 2; return 1; } // coluna B
    if (x < -1.55 || x > 1.2) return 0; return 1; });
}
export function makeCarKit(renderer) {
  // ambiente para os reflexos: céu, horizonte, prédios e asfalto
  const es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ float h=p.y; vec3 sky=mix(vec3(1.6,1.75,1.95),vec3(.22,.42,.85),pow(clamp(h,0.,1.),.5)); vec3 gnd=mix(vec3(.28,.26,.24),vec3(.07,.07,.075),clamp(-h*4.,0.,1.)); vec3 c=mix(gnd,sky,smoothstep(-.03,.03,h)); c=mix(c,vec3(.33,.30,.28),(1.-smoothstep(.02,.16,abs(h-.07)))*.6); gl_FragColor=vec4(c,1.); }' })));
  // (sem prédios em bloco no reflexo: viravam listras que pareciam amassados na pintura)
  const sunP = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.6, 4) })); sunP.position.set(-18, 26, 16); sunP.lookAt(0, 0, 0); es.add(sunP);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(es, 0.02).texture;
  const S = (color, rough, metal, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMap: env, side: THREE.DoubleSide, ...extra });
  const glass = S('#141c24', 0.04, 0.85, { envMapIntensity: 1.25 }), black = S('#0b0c0e', 0.45, 0.2), gloss = S('#0c0d10', 0.12, 0.6), rubber = S('#101012', 0.92, 0, { envMapIntensity: 0.25 }),
    alloy = S('#d5d8dc', 0.22, 0.95), dark = S('#3a3e44', 0.35, 0.9), disc = S('#8d9095', 0.4, 0.9), caliper = S('#c2161c', 0.35, 0.4), chrome = S('#eef0f2', 0.08, 1);
  const led = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3.3, 3.6) }), red = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.03, 0.04) }), amber = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.7, 0.05) });
  const paints = {}; const paint = (c) => paints[c] || (paints[c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.04, envMap: env, envMapIntensity: 1.05, side: THREE.DoubleSide }));
  // geometrias reaproveitadas
  const bodyG = bodyGeo(), cabG = cabGeo(), noseG = capGeo(XE), tailG = capGeo(-XE);
  const tube = (pts, r, mat, parent, seg = 60) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8, false), mat); parent.add(m); return m; };
  const mesh = (g, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const tireG = new THREE.LatheGeometry([[0.235, -0.105], [0.30, -0.122], [0.338, -0.11], [0.355, -0.075], [0.355, 0.075], [0.338, 0.11], [0.30, 0.122], [0.235, 0.105]].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  tireG.rotateX(Math.PI / 2);
  const rimShape = new THREE.Shape(); rimShape.absarc(0, 0, 0.245, 0, Math.PI * 2, false);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const h = new THREE.Path(); const p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
    h.moveTo(...p(0.075, 0.42)); h.lineTo(...p(0.212, 0.2)); h.absarc(0, 0, 0.212, a + 0.2, a + 1.06, false); h.lineTo(...p(0.075, 0.84)); h.closePath(); rimShape.holes.push(h); }
  const rimG = new THREE.ExtrudeGeometry(rimShape, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 40 });
  function wheel(parent, x, side) {
    const w = new THREE.Group(); w.position.set(x, WR, side * 0.805); if (side < 0) w.rotation.y = Math.PI; parent.add(w);
    mesh(tireG, rubber, w);
    mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.17, 40, 1, true), dark, w, 0, 0, 0).rotation.x = Math.PI / 2;
    mesh(new THREE.CircleGeometry(0.245, 40), black, w, 0, 0, -0.06);
    mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 32), disc, w, 0, 0, 0.02).rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.165, 0.028, 8, 16, 1.2), caliper, w, 0, 0, 0.045).rotation.z = 2.4;
    mesh(rimG, alloy, w, 0, 0, 0.06);
    mesh(new THREE.TorusGeometry(0.247, 0.012, 8, 48), alloy, w, 0, 0, 0.105);
    mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.04, 20), dark, w, 0, 0, 0.11).rotation.x = Math.PI / 2;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.011, 8, 6), chrome, w, Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.132); }
    for (const rr of [0.27, 0.3]) mesh(new THREE.TorusGeometry(rr, 0.003, 4, 48), black, w, 0, 0, 0.121);
  }
  return function car(colr, kind = 'sedan') {
    const c = new THREE.Group(), pm_ = paint(colr);
    for (const m of [mesh(bodyG, [pm_, black], c), mesh(noseG, pm_, c), mesh(tailG, pm_, c), mesh(cabG, [pm_, glass, gloss], c)]) m.receiveShadow = false; // evita manchas de sombra na lataria
    // faixa colada na lataria: entre t0(x) e t1(x)
    const patch = (x0, x1, t0, t1, mat, off, sd, n = 40) => mesh(grid(range(x0, x1, n).map((x, i) => range(0, 1, 6).map((v) => surf(x, t0(i / n) + (t1(i / n) - t0(i / n)) * v, sd, off))), () => 0), mat, c);
    const line = (pts, r, mat) => tube(pts, r, mat, c, Math.max(24, pts.length * 2));
    for (const sd of [-1, 1]) {
      const at = (x, y, off = 0.003) => new THREE.Vector3(x, y, sd * (sideZ(x, y) + off));
      for (const wx of WX) line(range(0.04, Math.PI - 0.04, 40).map((a) => { const x = wx + Math.cos(a) * (AR + 0.012), y = WR + Math.sin(a) * (AR + 0.012); return at(x, y, 0.004); }), 0.019, black);
      // saia preta
      patch(-1.04, 1.04, () => 0.15, () => 0.235, black, 0.004, sd);
      // portas
      for (const dx of [0.98, -0.055, -1.03]) line(range(0, 1, 16).map((v) => { const x = dx, s = sec(x); return at(x, s.yb + 0.085 + (s.ys - s.yb - 0.085) * v, 0.001); }), 0.0035, black);
      line(range(-1.03, 0.98, 30).map((x) => at(x, sec(x).yb + 0.085, 0.001)), 0.0035, black);
      for (const hx of [0.18, -0.84]) { const p = at(hx, sec(hx).yt - 0.14, 0.006); const h = mesh(new THREE.CapsuleGeometry(0.013, 0.14, 4, 10), chrome, c, p.x, p.y, p.z); h.rotation.z = Math.PI / 2; }
      line(range(-1.15, 1.0, 50).map((x) => cabPt(x, 0.035, sd, 0.004)), 0.008, chrome);
      // farol: lente escura fina acompanhando o bico, com filete de LED
      patch(1.93, 2.36, (k) => 0.665 - 0.07 * k * k, (k) => 0.69 + 0.055 * Math.sin(Math.PI * Math.min(1, k * 0.72)), gloss, 0.004, sd);
      patch(2.0, 2.35, (k) => 0.668 - 0.062 * k * k, (k) => 0.692 - 0.058 * k * k, led, 0.007, sd);
      // lanterna
      patch(-2.385, -1.98, (k) => 0.655, (k) => 0.66 + 0.09 * (1 - k), red, 0.005, sd);
      // retrovisor
      const mir = mesh(new THREE.SphereGeometry(0.1, 24, 16), pm_, c, 0.86, 1.045, sd * 0.985); mir.scale.set(0.8, 0.6, 1.15);
      const mg = mesh(new THREE.CircleGeometry(0.07, 24), chrome, c, 0.778, 1.045, sd * 0.985); mg.rotation.y = -Math.PI / 2; mg.scale.set(1.2, 0.68, 1);
      tube([new THREE.Vector3(0.88, 0.95, sd * 0.79), new THREE.Vector3(0.87, 1.02, sd * 0.94)], 0.022, gloss, c, 8);
      wheel(c, WX[0], sd); wheel(c, WX[1], sd);
    }
    // barra traseira de luz, contorno sobre a tampa
    const across = (x, t, off) => [...range(t, 1, 10).map((u) => surf(x, u, 1, off)), ...range(1, t, 10).slice(1).map((u) => surf(x, u, -1, off))];
    line(across(-2.34, 0.7, 0.006), 0.013, red);
    // frente e traseira: entradas de ar e para-choques embutidos
    const panel = (x, y, wd, ht, mat) => { const s = new THREE.Shape(), a = wd / 2, b = ht / 2, q = b * 0.8; s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, 0); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, 0); s.quadraticCurveTo(-a, -b, -a + q, -b);
      const m = mesh(new THREE.ShapeGeometry(s, 16), mat, c, x, y, 0); m.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; return m; };
    panel(2.438, 0.39, 0.80, 0.10, black); for (const sd of [-1, 1]) { const iv = panel(2.442, 0.42, 0.14, 0.13, gloss); iv.position.z = sd * 0.51; const dr = mesh(new THREE.BoxGeometry(0.006, 0.09, 0.016), led, c, 2.447, 0.42, sd * 0.51); dr.rotation.x = sd * 0.25; } panel(-2.438, 0.53, 0.9, 0.12, black);
    const plate = (x, y, ry) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 80; const g = cv.getContext('2d'); g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#1d4fa3'; g.fillRect(0, 0, 256, 20); g.fillStyle = '#111'; g.font = 'bold 46px sans-serif'; g.textAlign = 'center'; g.fillText('BRA2E26', 128, 68);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = mesh(new THREE.PlaneGeometry(0.40, 0.12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }), c, x, y, 0); m.rotation.y = ry; };
    plate(2.446, 0.50, Math.PI / 2); plate(-2.446, 0.70, -Math.PI / 2);
    if (kind === 'taxi') { const s = mesh(new THREE.CapsuleGeometry(0.085, 0.34, 6, 14), new THREE.MeshStandardMaterial({ color: '#fff0a0', emissive: '#7a6a20', roughness: 0.3 }), c, -0.1, 1.55, 0); s.rotation.x = Math.PI / 2; s.scale.set(1.2, 1, 0.8);
      for (const sd of [-1, 1]) patch(-0.98, 0.93, () => 0.40, () => 0.445, black, 0.004, sd); }
    return c;
  };
}
