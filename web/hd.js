import * as THREE from './lib/three.module.js';
export const HD = (location.hash || '').includes('hd');
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export const IMG = HD ? { brick: await load('tex/brick_diffuse.jpg') } : {};
// tijolo real por baixo da pintura da fachada (2 x 2 por andar), tingido pela cor do prédio
export function brickWall(g, w, h, color) {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.drawImage(IMG.brick, i * w / 2, j * h / 2, w / 2, h / 2);
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.72; g.fillStyle = color; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.18; g.fillRect(0, 0, w, h); g.restore();
}
// mapa de relevo (normal map) calculado a partir da própria textura
export function normalFrom(tex, strength) {
  const src = tex.image, w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), out = g.createImageData(w, h);
  const L = (x, y) => { const i = (((y + h) % h) * w + ((x + w) % w)) * 4; return (d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1) / 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (L(x - 1, y) - L(x + 1, y)) * strength, dy = (L(x, y + 1) - L(x, y - 1)) * -strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255; }
  g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.copy(tex.repeat); t.anisotropy = 8; return t;
}
// preto = fosco, claro = reflete (vidros das janelas)
export function glassMaps(rects, size = 512) {
  const make = (bg, fg) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, size, size); g.fillStyle = fg; for (const r of rects) g.fillRect(...r); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  return { roughnessMap: make('#ececec', '#161616'), metalnessMap: make('#000000', '#8c8c8c') };
}
// céu com sol usado nos reflexos
export function skyEnv(renderer) {
  const sc = new THREE.Scene();
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ vec3 d=normalize(p); vec3 c = d.y>0. ? mix(vec3(.78,.84,.9), vec3(.16,.34,.66), pow(d.y,.55)) : mix(vec3(.42,.39,.35), vec3(.12,.11,.1), -d.y); c += vec3(9.,7.6,5.6)*pow(max(dot(d,normalize(vec3(.6,.55,.55))),0.),600.); gl_FragColor=vec4(c,1.); }' });
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), m));
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, h = 1.2 + (i * 7 % 5) * 0.5; const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, h, 0.2), new THREE.MeshBasicMaterial({ color: ['#6b5a4a', '#8a7a68', '#4d5866'][i % 3] })); b.position.set(Math.cos(a) * 8, h / 2 - 0.4, Math.sin(a) * 8); b.lookAt(0, b.position.y, 0); sc.add(b); }
  const pm = new THREE.PMREMGenerator(renderer); return pm.fromScene(sc, 0.02).texture;
}

// árvore com folhas de verdade (uma malha por árvore, sem contorno de tinta nas folhas)
const leafNd = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
  vertexShader: 'varying float vD; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'varying float vD; void main(){ gl_FragColor=vec4(0.,0.,0.,vD); }' });
const leafMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, emissive: '#15240a' });
export function leafyTree(parent, bark, x, z, s, seed) {
  let n = seed * 99991 + 7; const R = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const limb = (a, b, r0, r1) => { const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 9), bark); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = true; parent.add(m); };
  const V = (dx, dy, dz) => new THREE.Vector3(x + dx * s, dy * s, z + dz * s);
  limb(V(0, 0, 0), V(0, 2.5, 0), 0.24 * s, 0.17 * s);
  const blobs = [[0, 4.5, 0, 1.7], [1.25, 3.8, 0.4, 1.15], [-1.25, 3.9, -0.3, 1.2], [0.2, 5.6, 0.3, 1.05], [-0.3, 3.7, 1.2, 1.0], [0.5, 4.2, -1.2, 1.05]];
  const pos = [], nor = [], col = [], shape = [[0, 1], [0.48, 0.35], [0.36, -0.45], [0, -1], [-0.36, -0.45], [-0.48, 0.35]];
  const c = new THREE.Color(), p = new THREE.Vector3(), out = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [bx, by, bz, r] of blobs) {
    limb(V(0, 2.3, 0), V(bx * 0.75, by - r * 0.25, bz * 0.75), 0.11 * s, 0.035 * s);
    const count = Math.round(420 * r * r), tone = R() * 0.05;
    for (let i = 0; i < count; i++) {
      const u = R() * 2 - 1, a = R() * 6.283, k = r * s * (0.55 + 0.55 * Math.sqrt(R()));
      out.set(Math.sqrt(1 - u * u) * Math.cos(a), u * 0.85, Math.sqrt(1 - u * u) * Math.sin(a));
      const cx = x + bx * s + out.x * k, cy = by * s + out.y * k, cz = z + bz * s + out.z * k, size = (0.1 + R() * 0.07) * s;
      q.setFromEuler(e.set(R() * 2 - 1, R() * 6.283, R() * 2 - 1));
      c.setHSL(0.24 + tone + R() * 0.035, 0.42 + R() * 0.2, 0.17 + R() * 0.13 + (u + 1) * 0.045);
      const nn = out.clone().add(new THREE.Vector3(0, 0.35, 0)).normalize();
      for (let t = 1; t < shape.length - 1; t++) for (const [sx, sy] of [shape[0], shape[t], shape[t + 1]]) { p.set(sx * size, sy * size, 0).applyQuaternion(q); pos.push(cx + p.x, cy + p.y, cz + p.z); nor.push(nn.x, nn.y, nn.z); col.push(c.r, c.g, c.b); }
    }
  }
  const geo = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  const m = new THREE.Mesh(geo, leafMat); m.castShadow = m.receiveShadow = true; m.userData.nd = leafNd; parent.add(m);
}

// ---------- prédios do fundo e calçada ----------
const rnd = (seed) => { let n = seed * 7919 + 13; return () => ((n = (n * 16807) % 2147483647) / 2147483647); };
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const speck = (g, w, h, R, n, a) => { for (let i = 0; i < n; i++) { const v = R() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a * R()})`; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); } };
// cada textura = 12,8 m (4 andares de 3,2 m)
function facade(kind) {
  const R = rnd(kind + 3), glass = []; const map = canvasTex(512, 512, (g, w, h) => {
    const pane = (x, y, pw, ph, top, bot) => { const gr = g.createLinearGradient(x, y, x + pw * 0.3, y + ph); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
      if (R() < 0.3) { g.fillStyle = `rgba(235,225,200,${0.25 + R() * 0.35})`; g.fillRect(x, y, pw, ph * (0.2 + R() * 0.5)); } glass.push([x, y, pw, ph]); };
    if (kind === 0) { g.fillStyle = '#b9b0a0'; g.fillRect(0, 0, w, h); speck(g, w, h, R, 14000, 0.14); // faixas de janelas em concreto
      for (let f = 0; f < 4; f++) { const y = f * 128; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + 30, w, 8); for (let i = 0; i < 8; i++) pane(i * 64 + 2, y + 38, 60, 66, '#5d7690', '#27374a'); g.fillStyle = '#d6cfc0'; g.fillRect(0, y + 104, w, 7); } }
    else if (kind === 1) { g.fillStyle = '#243444'; g.fillRect(0, 0, w, h); // cortina de vidro
      for (let f = 0; f < 4; f++) for (let i = 0; i < 6; i++) { const l = 30 + R() * 14; pane(i * 85.33 + 2, f * 128 + 3, 82, 106, `hsl(208,32%,${l + 12}%)`, `hsl(212,38%,${l - 10}%)`); g.fillStyle = '#16222e'; g.fillRect(i * 85.33 + 2, f * 128 + 111, 82, 15); } }
    else { g.fillStyle = '#a8876a'; g.fillRect(0, 0, w, h); speck(g, w, h, R, 16000, 0.18); // pedra com janelas recortadas
      for (let i = 0; i < 4; i++) { g.fillStyle = '#c2a386'; g.fillRect(i * 128, 0, 24, h); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(i * 128 + 24, 0, 6, h); }
      for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) { const x = i * 128 + 46, y = f * 128 + 24; g.fillStyle = '#5a4636'; g.fillRect(x - 5, y - 5, 72, 90); pane(x, y, 62, 80, '#56708a', '#1f2d3d'); g.fillStyle = '#e1d5c2'; g.fillRect(x + 29, y, 4, 80); g.fillRect(x - 9, y + 84, 80, 8); } }
  });
  const maps = glassMaps(glass);
  return new THREE.MeshStandardMaterial({ map, ...maps, roughness: 1, metalness: 1, envMapIntensity: 1 });
}
export function hdTowers(g) {
  const mats = [facade(0), facade(1), facade(2)];
  const cap = new THREE.MeshStandardMaterial({ color: '#7d7a74', roughness: 0.8 }), dark = new THREE.MeshStandardMaterial({ color: '#3c3e42', roughness: 0.6, metalness: 0.4 });
  const blk = (w, h, d, mat, x, y, z) => { const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / 12.8, uv.getY(i) * dims[f][1] / 12.8); }
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y + h / 2, z); g.add(m); return m; };
  const R = rnd(41);
  for (let i = 0; i < 14; i++) {
    const w = 10 + R() * 8, h = 24 + R() * 40, x = i < 7 ? -104 + i * 10.5 + R() * 3 : 40 + (i - 7) * 10.5 + R() * 3, z = -60 - (i % 3) * 55 - R() * 12, k = [0, 1, 2, 2, 0, 1, 2, 0, 1, 0, 2, 1, 2, 0][i], mat = mats[k], tiers = 1 + Math.floor(R() * 3);
    blk(w + 1.6, 6.4, 12.6, mats[0], x, 0, z); blk(w + 2.2, 0.5, 13.2, cap, x, 6.4, z);
    let y = 6, ww = w, dd = 11;
    for (let t = 0; t < tiers; t++) { const th = Math.round(h * [1, 0.72, 0.6][tiers - 1] * (t ? 0.35 : 1) / 3.2) * 3.2; blk(ww, th, dd, mat, x, y, z); y += th; blk(ww + 0.7, 0.7, dd + 0.7, cap, x, y, z); y += 0.7; ww *= 0.72; dd *= 0.78; }
    blk(ww * 0.6, 2.2, dd * 0.6, dark, x - ww * 0.1, y, z);
    if (R() < 0.6) blk(0.25, 5 + R() * 7, 0.25, dark, x + ww * 0.2, y + 2.2, z);
    if (k === 0) for (const e of [-1, 1]) blk(0.7, y - 6, 0.7, cap, x + e * (w / 2), 6, z + 5.6);
  }
}
export function hdPaving() {
  const R = rnd(77);
  const map = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#57534c'; g.fillRect(0, 0, w, h); // 3 m x 3 m, blocos de 50 x 25 cm
    const bw = 1024 / 6, bh = 1024 / 12;
    for (let j = 0; j < 12; j++) for (let i = -1; i < 6; i++) { const x = i * bw + (j % 2) * bw / 2, warm = R() < 0.18; g.fillStyle = warm ? `hsl(${18 + R() * 12},${16 + R() * 10}%,${46 + R() * 10}%)` : `hsl(${34 + R() * 12},${6 + R() * 6}%,${50 + R() * 14}%)`; g.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 3, j * bh + 3, bw - 6, 3); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, (j + 1) * bh - 7, bw - 6, 4); }
    speck(g, w, h, R, 60000, 0.28);
    for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(40,34,26,${0.06 + R() * 0.1})`; g.beginPath(); g.ellipse(R() * w, R() * h, 15 + R() * 70, 10 + R() * 40, R() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 22; i++) { g.fillStyle = 'rgba(30,30,32,.45)'; g.beginPath(); g.arc(R() * w, R() * h, 3 + R() * 5, 0, 7); g.fill(); }
  });
  const n = normalFrom(map, 5);
  return new THREE.MeshStandardMaterial({ map, normalMap: n, roughness: 0.82, envMapIntensity: 0.3 });
}
// golas de árvore, grelhas de bueiro, juntas do meio-fio e sarjeta
export function hdStreet(g, treeSpots) {
  const m = (c, r = 0.8, me = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: me });
  const soil = m('#3b2c20', 1), iron = m('#34363a', 0.5, 0.75), joint = m('#4a4640', 1), gutter = m('#2a2b2e', 0.55, 0.1);
  const box = (w, h, d, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.receiveShadow = true; g.add(o); };
  for (const [x, z] of treeSpots) { box(1.5, 0.02, 1.5, iron, x, 0.165, z); box(1.2, 0.02, 1.2, soil, x, 0.177, z); }
  for (const x of [1.5, -9.6]) for (let z = 12; z > -90; z -= 1.2) box(0.235, 0.265, 0.025, joint, x, 0.06, z);
}

// horizonte aberto: gramado, árvores e morros no lugar dos prédios
export function hdCampo(g, bark, tree) {
  const R = rnd(5);
  const grama = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#5f7f3a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { c.strokeStyle = `hsl(${78 + R() * 30},${30 + R() * 25}%,${24 + R() * 24}%)`; const x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R() * 4 - 2, y - 3 - R() * 6); c.stroke(); } });
  grama.repeat.set(5, 40);
  const mg = new THREE.MeshStandardMaterial({ map: grama, roughness: 1, envMapIntensity: 0.2 });
  for (const x of [25.4, -29.5]) { const m = new THREE.Mesh(new THREE.BoxGeometry(20, 0.2, 160), mg); m.position.set(x, 0.06, -50); m.receiveShadow = true; g.add(m); }
  for (let i = 0; i < 18; i++) { const sd = i % 2 ? 1 : -1; tree(g, bark, sd * (18 + R() * 14), 2 - Math.floor(i / 2) * 11 - R() * 5, 0.9 + R() * 0.5, 100 + i); }
  for (let i = 0; i < 9; i++) tree(g, bark, -36 + i * 9 + R() * 3, -108 - R() * 12, 1.5 + R() * 0.6, 200 + i);
  ['#5d7f45', '#6f8f58', '#86a07a'].forEach((cor, k) => { const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 1, envMapIntensity: 0.15 });
    for (let i = 0; i < 6; i++) { const r = 30 + R() * 22, o = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), m); o.position.set(-150 + i * 60 + k * 23 + R() * 20, -r * (0.72 - k * 0.07), -150 - k * 45 - R() * 20); g.add(o); } });
}
