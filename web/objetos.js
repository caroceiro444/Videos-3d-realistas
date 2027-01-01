// Biblioteca de objetos detalhados. Medidas em metros, base no chão (y = 0), frente para +z.
import * as THREE from './lib/three.module.js';

const std = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
function madeira(base, seed = 1) { // veios pintados
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); let n = seed * 131 + 7; const R = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  g.fillStyle = base; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${R() < 0.6 ? '45,22,8' : '255,222,170'},${0.08 + R() * 0.22})`; g.lineWidth = 0.6 + R() * 2.4; const y = R() * 128; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(150, y + R() * 12 - 6, 340, y + R() * 12 - 6, 512, y + R() * 8 - 4); g.stroke(); }
  for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(50,25,10,.55)'; g.beginPath(); g.ellipse(R() * 512, R() * 128, 5 + R() * 9, 2 + R() * 4, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.55 });
}
const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
// caixa com quinas arredondadas (nada de aresta viva)
function chanfro(w, h, d, r = 0.01) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelEnabled: true, bevelSize: r * 0.5, bevelThickness: r, bevelSegments: 3, curveSegments: 6 }); geo.translate(0, 0, -(d - r * 2) / 2); return geo;
}
const torno = (pontos, seg = 40) => new THREE.LatheGeometry(pontos.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const tubo = (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 10, false);
const parafuso = (g, mat, x, y, z, eixo = 'z', r = 0.012) => { const m = add(g, new THREE.CylinderGeometry(r, r, 0.012, 6), mat, x, y, z); if (eixo === 'z') m.rotation.x = Math.PI / 2; if (eixo === 'x') m.rotation.z = Math.PI / 2; };

export function banco() {
  const g = new THREE.Group(), ferro = std('#1f2326', 0.42, 0.75), aco = std('#b8bcc0', 0.3, 0.9), tabua = madeira('#a9672f', 3);
  for (const x of [-0.82, 0, 0.82]) { // pés de ferro fundido em curva
    const lado = (pts, r = 0.028) => add(g, tubo(pts.map(([y, z]) => [x, y, z]), r), ferro);
    lado([[0.02, 0.3], [0.22, 0.2], [0.43, 0.24], [0.45, 0.0], [0.43, -0.2]]); lado([[0.02, -0.34], [0.25, -0.2], [0.45, -0.22], [0.68, -0.28], [0.92, -0.36]]);
    for (const z of [0.3, -0.34]) add(g, torno([[0, 0], [0.055, 0], [0.05, 0.018], [0.028, 0.035], [0, 0.035]], 20), ferro, x, 0, z);
    if (x) { lado([[0.43, 0.23], [0.62, 0.27], [0.69, 0.12], [0.67, -0.12], [0.66, -0.27]], 0.024); add(g, new THREE.TorusGeometry(0.07, 0.014, 8, 24), ferro, x, 0.27, -0.02).rotation.y = Math.PI / 2; }
  }
  for (let i = 0; i < 5; i++) { add(g, chanfro(1.86, 0.032, 0.082), tabua, 0, 0.485, 0.22 - i * 0.1); for (const x of [-0.82, 0, 0.82]) parafuso(g, aco, x, 0.507, 0.22 - i * 0.1, 'y'); }
  for (let i = 0; i < 4; i++) { const y = 0.6 + i * 0.1, z = -0.235 - i * 0.032; add(g, chanfro(1.86, 0.082, 0.03), tabua, 0, y, z).rotation.x = -0.3; for (const x of [-0.82, 0, 0.82]) parafuso(g, aco, x, y, z + 0.022); }
  return g;
}
export function lixeira() {
  const g = new THREE.Group(), verde = std('#1f4d38', 0.45, 0.55), escuro = std('#141719', 0.5, 0.6), aco = std('#c3c7ca', 0.28, 0.9);
  add(g, torno([[0, 0], [0.25, 0], [0.26, 0.03], [0.21, 0.07], [0.19, 0.1], [0, 0.1]]), escuro);
  add(g, new THREE.CylinderGeometry(0.22, 0.2, 0.72, 32, 1, true), std('#0c0f0d', 0.9), 0, 0.48, 0);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, p = new THREE.Group(); p.rotation.y = a; add(p, chanfro(0.038, 0.74, 0.018, 0.006), verde, 0, 0.48, 0.255).rotation.x = 0.028; g.add(p); }
  for (const [y, r] of [[0.13, 0.252], [0.83, 0.268]]) add(g, new THREE.TorusGeometry(r, 0.018, 10, 48), aco, 0, y, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; add(g, tubo([[Math.cos(a) * 0.25, 0.83, Math.sin(a) * 0.25], [Math.cos(a) * 0.25, 0.98, Math.sin(a) * 0.25], [Math.cos(a) * 0.19, 1.04, Math.sin(a) * 0.19]], 0.014, 16), escuro); }
  add(g, torno([[0.3, 1.02], [0.305, 1.05], [0.24, 1.11], [0.12, 1.145], [0, 1.155]]), verde); add(g, torno([[0.3, 1.02], [0.18, 1.04], [0, 1.05]]), escuro);
  add(g, chanfro(0.17, 0.09, 0.012), aco, 0, 0.62, 0.275);
  return g;
}
export function hidrante() {
  const g = new THREE.Group(), verm = std('#b81f1c', 0.34, 0.35), ouro = std('#d8a928', 0.38, 0.7), ferro = std('#55585c', 0.45, 0.8);
  add(g, torno([[0, 0], [0.2, 0], [0.205, 0.05], [0.15, 0.07], [0.135, 0.11], [0.125, 0.5], [0.14, 0.52], [0.175, 0.54], [0.175, 0.585], [0.14, 0.6], [0.145, 0.66], [0.125, 0.74], [0.08, 0.8], [0.04, 0.82], [0, 0.825]]), verm);
  add(g, new THREE.CylinderGeometry(0.035, 0.042, 0.06, 5), ouro, 0, 0.85, 0);
  for (const [y, r] of [[0.055, 0.178], [0.563, 0.16]]) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; parafuso(g, ferro, Math.cos(a) * r, y + 0.03, Math.sin(a) * r, 'y', 0.018); }
  for (const [a, r, comp] of [[0, 0.088, 0.09], [Math.PI / 2, 0.06, 0.075], [-Math.PI / 2, 0.06, 0.075]]) { const p = new THREE.Group(); p.position.y = 0.37; p.rotation.y = a;
    const cil = (rr, len, z, mat, n = 28) => { add(p, new THREE.CylinderGeometry(rr, rr, len, n), mat, 0, 0, z).rotation.x = Math.PI / 2; };
    cil(r, comp, 0.11 + comp / 2, verm); cil(r * 1.18, 0.028, 0.11 + comp, verm); cil(r * 0.92, 0.035, 0.13 + comp, ouro); cil(r * 0.34, 0.03, 0.16 + comp, ouro, 5);
    for (let i = 0; i < 12; i++) { const t = i / 11; add(p, new THREE.TorusGeometry(0.013, 0.0035, 6, 12), ferro, r * 0.9 - t * 0.02, -r - Math.sin(t * Math.PI) * 0.075 + t * 0.01, 0.12 + comp - t * 0.08).rotation.y = i % 2 ? Math.PI / 2 : 0; }
    g.add(p); }
  return g;
}
export function poste(altura = 5.2) {
  const g = new THREE.Group(), ferro = std('#23282b', 0.4, 0.75), vidro = new THREE.MeshStandardMaterial({ color: '#fff1cc', emissive: '#ffd890', emissiveIntensity: 0.45, roughness: 0.15, transparent: true, opacity: 0.9 });
  add(g, torno([[0, 0], [0.24, 0], [0.24, 0.07], [0.18, 0.1], [0.17, 0.5], [0.2, 0.54], [0.13, 0.62], [0.09, 0.8], [0.085, 0.84], [0, 0.84]]), ferro);
  add(g, new THREE.CylinderGeometry(0.045, 0.078, altura - 0.8, 16), ferro, 0, 0.8 + (altura - 0.8) / 2, 0);
  for (const y of [1.25, altura * 0.62, altura - 0.12]) add(g, new THREE.TorusGeometry(0.076, 0.022, 10, 24), ferro, 0, y, 0).rotation.x = Math.PI / 2;
  add(g, tubo([[0, altura - 0.15, 0], [0, altura + 0.35, 0.12], [0, altura + 0.45, 0.5], [0, altura + 0.22, 0.78]], 0.034), ferro);
  add(g, tubo([[0, altura - 0.55, 0.05], [0, altura - 0.15, 0.3], [0, altura + 0.12, 0.28], [0, altura + 0.06, 0.16], [0, altura - 0.04, 0.22]], 0.015), ferro);
  const y = altura - 0.28, z = 0.78;
  add(g, torno([[0.02, 0.5], [0.07, 0.44], [0.2, 0.36], [0.215, 0.33], [0.16, 0.32]], 6), ferro, 0, y, z);
  add(g, new THREE.CylinderGeometry(0.16, 0.105, 0.34, 6), vidro, 0, y + 0.15, z);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(g, tubo([[Math.sin(a) * 0.162, y + 0.32, z + Math.cos(a) * 0.162], [Math.sin(a) * 0.108, y - 0.02, z + Math.cos(a) * 0.108]], 0.008, 4), ferro); }
  add(g, torno([[0, -0.1], [0.025, -0.08], [0.02, -0.05], [0.11, -0.03], [0.115, 0]], 6), ferro, 0, y, z);
  return g;
}
export function pilarete() {
  const g = new THREE.Group(), ferro = std('#26292c', 0.4, 0.75), faixa = std('#e8c33a', 0.35, 0.6);
  add(g, torno([[0, 0], [0.11, 0], [0.11, 0.035], [0.078, 0.06], [0.062, 0.62], [0.075, 0.645], [0.075, 0.665], [0.055, 0.69], [0.05, 0.72], [0.08, 0.76], [0.078, 0.81], [0.045, 0.85], [0, 0.86]]), ferro);
  add(g, new THREE.CylinderGeometry(0.0665, 0.0678, 0.055, 40, 1, true), faixa, 0, 0.53, 0);
  return g;
}
export function cadeira() {
  const g = new THREE.Group(), m = madeira('#7c4a25', 9);
  for (const x of [-0.19, 0.19]) { add(g, tubo([[x, 0, 0.2], [x * 0.97, 0.25, 0.18], [x * 0.97, 0.46, 0.17]], 0.022, 12), m); add(g, tubo([[x, 0, -0.24], [x * 0.96, 0.24, -0.17], [x * 0.95, 0.47, -0.17], [x * 0.98, 0.72, -0.21], [x, 0.93, -0.25]], 0.023), m); add(g, tubo([[x, 0.17, 0.19], [x, 0.17, -0.19]], 0.012, 4), m); }
  add(g, chanfro(0.46, 0.045, 0.43, 0.02), m, 0, 0.475, 0);
  add(g, tubo([[-0.19, 0.9, -0.25], [0, 0.95, -0.285], [0.19, 0.9, -0.25]], 0.032, 24), m);
  for (const x of [-0.085, 0, 0.085]) add(g, chanfro(0.042, 0.4, 0.014), m, x, 0.7, -0.225 - (x ? 0 : 0.012)).rotation.x = -0.12;
  add(g, tubo([[-0.19, 0.22, 0], [0.19, 0.22, 0]], 0.012, 4), m);
  return g;
}
export function mesa() {
  const g = new THREE.Group(), tampo = madeira('#8b5a2b', 5), m = madeira('#6d4220', 6);
  for (let i = 0; i < 5; i++) add(g, chanfro(1.4, 0.045, 0.158, 0.012), tampo, 0, 0.755, -0.32 + i * 0.16);
  const perna = torno([[0, 0], [0.03, 0], [0.038, 0.04], [0.025, 0.08], [0.036, 0.2], [0.045, 0.34], [0.027, 0.5], [0.036, 0.54], [0.036, 0.57], [0.028, 0.59], [0, 0.59]], 24);
  for (const x of [-0.6, 0.6]) for (const z of [-0.31, 0.31]) { add(g, perna, m, x, 0, z); add(g, chanfro(0.078, 0.15, 0.078), m, x, 0.66, z); }
  for (const z of [-0.31, 0.31]) add(g, chanfro(1.13, 0.085, 0.025), m, 0, 0.685, z);
  for (const x of [-0.6, 0.6]) add(g, chanfro(0.025, 0.085, 0.55), m, x, 0.685, 0);
  return g;
}
export function barril() {
  const g = new THREE.Group(), m = madeira('#99602d', 12), aro = std('#4b4f53', 0.45, 0.85);
  const raio = (y) => 0.27 + Math.sin(y / 0.9 * Math.PI) * 0.075;
  for (let i = 0; i < 22; i++) { const pts = []; for (let k = 0; k <= 12; k++) { const y = k / 12 * 0.9; pts.push([raio(y), y]); }
    const aduela = add(g, new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 3, i / 22 * Math.PI * 2, Math.PI * 2 / 22 * 0.93), m); aduela.material.side = THREE.DoubleSide; }
  add(g, new THREE.LatheGeometry(Array.from({ length: 13 }, (_, k) => new THREE.Vector2(raio(k / 12 * 0.9) - 0.012, k / 12 * 0.9)), 48), std('#3a2412', 0.9)); // fundo escuro nas frestas
  for (const y of [0.055, 0.2, 0.7, 0.845]) add(g, new THREE.CylinderGeometry(raio(y + 0.022) + 0.008, raio(y - 0.022) + 0.008, 0.044, 48, 1, true), aro, 0, y, 0).material.side = THREE.DoubleSide;
  add(g, new THREE.CylinderGeometry(0.265, 0.265, 0.03, 40), m, 0, 0.86, 0); parafuso(g, aro, 0.1, 0.88, 0.04, 'y', 0.035);
  return g;
}
export function caixote() {
  const g = new THREE.Group(), m = madeira('#bd8a4e', 15), q = madeira('#96662f', 16), prego = std('#3f4246', 0.4, 0.85);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 0.08 + i * 0.15;
    add(g, chanfro(0.62, 0.132, 0.022, 0.006), m, 0, y, s * 0.3); add(g, chanfro(0.022, 0.132, 0.6, 0.006), m, s * 0.31, y, 0);
    for (const x of [-0.28, 0.28]) parafuso(g, prego, x, y, s * 0.335, 'z', 0.008); }
  for (const x of [-0.3, 0.3]) for (const z of [-0.29, 0.29]) add(g, chanfro(0.06, 0.64, 0.06, 0.01), q, x, 0.31, z);
  for (const z of [-0.318, 0.318]) add(g, chanfro(0.72, 0.065, 0.018, 0.005), q, 0, 0.31, z).rotation.z = z > 0 ? 0.72 : -0.72;
  for (let i = 0; i < 4; i++) add(g, chanfro(0.62, 0.022, 0.136, 0.006), m, 0, 0.62, -0.225 + i * 0.15);
  return g;
}
export function vaso() {
  const g = new THREE.Group(), barro = std('#b4603a', 0.82), terra = std('#33241a', 1), folha = new THREE.MeshStandardMaterial({ color: '#3f7a34', roughness: 0.55, side: THREE.DoubleSide });
  add(g, torno([[0, 0], [0.15, 0], [0.165, 0.03], [0.22, 0.34], [0.255, 0.35], [0.258, 0.41], [0.228, 0.42], [0.21, 0.37], [0, 0.37]], 48), barro);
  add(g, new THREE.CircleGeometry(0.21, 32), terra, 0, 0.385, 0).rotation.x = -Math.PI / 2;
  let n = 99; const R = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) { const a = R() * Math.PI * 2, abre = 0.08 + R() * 0.36, alt = 0.25 + R() * 0.5, geo = new THREE.PlaneGeometry(0.09, 0.5, 4, 12), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = p.getY(k) / 0.5 + 0.5, largura = Math.sin(Math.min(1, t * 0.92 + 0.08) * Math.PI), x = p.getX(k) * largura;
      p.setXYZ(k, x, 0.38 + alt * Math.sin(t * 2.1) / Math.sin(2.1) * Math.min(1, t * 1.4), 0.02 + abre * t * t + Math.abs(x) * 0.35); }
    geo.computeVertexNormals(); add(g, geo, folha).rotation.y = a; }
  return g;
}
// tecido com trama
function tecido(cor) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = cor; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 3) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(i, 0, 1, 128); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, i, 128, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.2, roughness: 0.92 }); }
const bola = (g, r, mat, x, y, z) => add(g, new THREE.SphereGeometry(r, 20, 14), mat, x, y, z);

export function cama() {
  const g = new THREE.Group(), m = madeira('#6e3f1f', 21), lencol = tecido('#f1ede4'), colcha = tecido('#35618f'), trav = tecido('#fbf8f0');
  const poste = torno([[0, 0], [0.04, 0], [0.055, 0.06], [0.045, 0.1], [0.05, 0.5], [0.062, 0.54], [0.042, 0.58], [0.05, 0.62], [0, 0.66]], 24);
  for (const x of [-0.72, 0.72]) { add(g, poste, m, x, 0, -1.02).scale.y = 1.75; add(g, poste, m, x, 0, 1.02); add(g, chanfro(0.06, 0.2, 1.98, 0.018), m, x, 0.3, 0); }
  add(g, tubo([[-0.72, 0.98, -1.02], [-0.35, 1.08, -1.02], [0, 1.16, -1.02], [0.35, 1.08, -1.02], [0.72, 0.98, -1.02]], 0.045), m);
  add(g, chanfro(1.4, 0.13, 0.045), m, 0, 0.42, -1.02); for (let x = -0.54; x <= 0.55; x += 0.18) add(g, torno([[0, 0], [0.018, 0], [0.032, 0.2], [0.016, 0.42], [0.022, 0.52], [0, 0.52]], 14), m, x, 0.48, -1.02);
  add(g, chanfro(1.4, 0.26, 0.05), m, 0, 0.36, 1.02);
  add(g, chanfro(1.38, 0.22, 1.98, 0.07), lencol, 0, 0.47, 0);
  add(g, chanfro(1.46, 0.1, 1.38, 0.045), colcha, 0, 0.59, 0.31); add(g, chanfro(1.47, 0.045, 0.22, 0.02), lencol, 0, 0.65, -0.36);
  for (const x of [-0.34, 0.34]) { const t = add(g, new THREE.SphereGeometry(0.3, 32, 20), trav, x, 0.66, -0.72); t.scale.set(1, 0.32, 0.62); }
  return g;
}
export function sofa() {
  const g = new THREE.Group(), pano = tecido('#8a3b34'), alm = tecido('#d9a441'), pe = madeira('#4a2a14', 23), botao = std('#5e231f', 0.7);
  add(g, chanfro(1.9, 0.22, 0.86, 0.06), pano, 0, 0.27, 0); add(g, chanfro(1.9, 0.58, 0.22, 0.1), pano, 0, 0.66, -0.34).rotation.x = -0.1;
  for (const x of [-0.5, 0, 0.5]) { add(g, chanfro(0.49, 0.17, 0.66, 0.07), pano, x, 0.45, 0.07); add(g, chanfro(0.48, 0.42, 0.16, 0.075), pano, x, 0.74, -0.2).rotation.x = -0.14; bola(g, 0.018, botao, x, 0.77, -0.112); }
  for (const x of [-0.9, 0.9]) { add(g, chanfro(0.2, 0.34, 0.86, 0.08), pano, x, 0.46, 0); add(g, new THREE.CylinderGeometry(0.13, 0.13, 0.86, 28), pano, x * 1.015, 0.65, 0).rotation.x = Math.PI / 2; add(g, new THREE.TorusGeometry(0.1, 0.012, 8, 28), botao, x * 1.015, 0.65, 0.435); }
  for (const x of [-0.86, 0.86]) for (const z of [-0.34, 0.34]) add(g, torno([[0, 0], [0.022, 0], [0.045, 0.14], [0.05, 0.16], [0, 0.16]], 16), pe, x, 0, z);
  add(g, chanfro(0.36, 0.34, 0.12, 0.055), alm, -0.62, 0.7, 0.02).rotation.set(-0.25, 0.25, 0.12);
  return g;
}
export function geladeira() {
  const g = new THREE.Group(), corpo = std('#c9ced3', 0.28, 0.75), porta = std('#dfe3e7', 0.22, 0.8), borracha = std('#2a2d31', 0.9), puxador = std('#6d737a', 0.25, 0.95);
  add(g, chanfro(0.76, 1.76, 0.66, 0.035), corpo, 0, 0.93, 0);
  for (const [y, h] of [[1.55, 0.5], [0.67, 1.2]]) { add(g, chanfro(0.74, h + 0.012, 0.02, 0.008), borracha, 0, y, 0.335); add(g, chanfro(0.75, h, 0.065, 0.028), porta, 0, y, 0.375); }
  for (const [a, b] of [[1.38, 1.72], [0.62, 1.16]]) add(g, tubo([[-0.28, a, 0.41], [-0.28, a + 0.04, 0.46], [-0.28, b - 0.04, 0.46], [-0.28, b, 0.41]], 0.016, 24), puxador);
  add(g, chanfro(0.16, 0.22, 0.012), borracha, 0.12, 1.02, 0.41); add(g, chanfro(0.12, 0.08, 0.008), std('#6fd2ff', 0.2, 0.2), 0.12, 1.07, 0.416); add(g, chanfro(0.07, 0.04, 0.02), puxador, 0.12, 0.95, 0.418);
  for (let i = 0; i < 12; i++) add(g, chanfro(0.022, 0.04, 0.012, 0.004), borracha, -0.22 + i * 0.04, 0.035, 0.31);
  for (const x of [-0.32, 0.32]) for (const z of [-0.27, 0.27]) add(g, new THREE.CylinderGeometry(0.028, 0.035, 0.05, 12), borracha, x, 0.025, z);
  for (const y of [1.81, 1.29]) add(g, chanfro(0.06, 0.018, 0.07, 0.006), puxador, 0.33, y, 0.37);
  return g;
}
export function bicicleta() {
  const g = new THREE.Group(), quadro = std('#1d6f8f', 0.28, 0.65), pneu = std('#17181a', 0.9), aro = std('#c8ccd0', 0.25, 0.92), couro = std('#4a2c1c', 0.6);
  const t = (a, b, r = 0.018, mat = quadro) => add(g, tubo([a, a.map((v, i) => (v + b[i]) / 2), b], r, 8), mat);
  const roda = (x) => { add(g, new THREE.TorusGeometry(0.31, 0.026, 12, 56), pneu, x, 0.34, 0); add(g, new THREE.TorusGeometry(0.283, 0.009, 8, 56), aro, x, 0.34, 0);
    add(g, new THREE.CylinderGeometry(0.028, 0.028, 0.09, 16), aro, x, 0.34, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, z = i % 2 ? 0.035 : -0.035; t([x, 0.34, z], [x + Math.cos(a) * 0.283, 0.34 + Math.sin(a) * 0.283, 0], 0.0022, aro); }
    add(g, new THREE.TorusGeometry(0.352, 0.012, 8, 40, Math.PI * 0.8), quadro, x, 0.34, 0).rotation.z = Math.PI * 0.1; };
  roda(-0.55); roda(0.55);
  const pedal = [-0.06, 0.32, 0], sel = [-0.2, 0.78, 0], dir = [0.34, 0.76, 0], baixo = [0.37, 0.62, 0];
  t(pedal, sel); t(sel, dir); t(pedal, baixo); t(dir, baixo, 0.026); for (const z of [-0.05, 0.05]) { t([-0.55, 0.34, z], pedal, 0.012); t([-0.55, 0.34, z], [sel[0], sel[1] - 0.04, 0], 0.011); t(baixo, [0.55, 0.34, z], 0.014); }
  t(sel, [-0.23, 0.87, 0], 0.012, aro); const s = add(g, new THREE.SphereGeometry(0.1, 24, 14), couro, -0.23, 0.9, 0); s.scale.set(1.35, 0.32, 0.6);
  t(dir, [0.31, 0.93, 0], 0.014, aro); add(g, tubo([[0.24, 0.9, -0.28], [0.32, 0.95, -0.14], [0.31, 0.93, 0], [0.32, 0.95, 0.14], [0.24, 0.9, 0.28]], 0.013), aro);
  for (const z of [-0.26, 0.26]) add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.11, 14), couro, 0.245, 0.902, z).rotation.x = Math.PI / 2;
  add(g, new THREE.TorusGeometry(0.095, 0.012, 8, 32), aro, -0.06, 0.32, 0.055); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; add(g, chanfro(0.012, 0.012, 0.008, 0.002), aro, -0.06 + Math.cos(a) * 0.11, 0.32 + Math.sin(a) * 0.11, 0.055); }
  for (const z of [0.022, -0.022]) t([-0.06, 0.32 + (z > 0 ? 0.107 : -0.1), 0.055], [-0.55, 0.34 + (z > 0 ? 0.05 : -0.05), 0.055], 0.005, pneu);
  for (const k of [-1, 1]) { const ponta = [-0.06 + k * 0.1, 0.32 - k * 0.12, k * 0.09]; t([-0.06, 0.32, k * 0.07], ponta, 0.012, aro); add(g, chanfro(0.1, 0.028, 0.08, 0.008), pneu, ponta[0], ponta[1], k * 0.135); }
  add(g, torno([[0, 0], [0.03, 0.005], [0.055, 0.06], [0.05, 0.065], [0, 0.065]], 20), aro, 0.41, 0.72, 0).rotation.z = -Math.PI / 2;
  return g;
}
export function barco() {
  const g = new THREE.Group(), casco = madeira('#a2391f', 31), borda = madeira('#caa069', 32), dentro = madeira('#b9854b', 33); casco.side = THREE.DoubleSide;
  const meia = (t) => 0.62 * Math.pow(Math.max(0, Math.sin(Math.PI * (0.16 + t * 0.84))), 0.7), alt = (t) => 0.46 + Math.pow(Math.abs(t - 0.45) * 1.8, 3) * 0.2;
  const ponto = (t, v) => { const a = v * Math.PI, w = meia(t), h = alt(t); return [(t - 0.5) * 2.8, h - Math.sin(a) * (h - 0.04 - Math.pow(Math.abs(t - 0.5) * 2, 4) * 0.22), Math.cos(a) * w * (0.75 + 0.25 * Math.abs(Math.cos(a)))]; };
  const N = 40, M = 24, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { pos.push(...ponto(i / N, j / M)); uv.push(i / N * 2, j / M * 3); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); add(g, geo, casco);
  for (const v of [0, 1]) add(g, tubo(Array.from({ length: 13 }, (_, i) => ponto(i / 12, v)), 0.035, 60), borda);
  for (const v of [0.18, 0.32, 0.68, 0.82]) add(g, tubo(Array.from({ length: 13 }, (_, i) => { const p = ponto(i / 12, v); return [p[0], p[1], p[2] * 1.012]; }), 0.009, 60), borda);
  add(g, chanfro(0.05, alt(0) - 0.04, 2 * meia(0), 0.012), borda, -1.4, (alt(0) + 0.24) / 2 + 0.02, 0).scale.y = 0.8;
  add(g, tubo([ponto(1, 0.5), [1.47, 0.5, 0], [1.44, 0.82, 0]], 0.035, 20), borda);
  for (const t of [0.22, 0.48, 0.72]) add(g, chanfro(0.2, 0.04, meia(t) * 1.9, 0.012), dentro, (t - 0.5) * 2.8, 0.34, 0);
  for (const k of [-1, 1]) { const r = new THREE.Group(); add(r, tubo([[0, 0.54, k * 0.2], [0.06, 0.52, k * 0.7], [0.14, 0.34, k * 1.25]], 0.022, 16), dentro); add(r, chanfro(0.3, 0.018, 0.14, 0.006), dentro, 0.18, 0.27, k * 1.38).rotation.set(k * 0.55, -k * 1.3, 0); add(r, new THREE.TorusGeometry(0.04, 0.012, 8, 20), std('#3b3e42', 0.4, 0.85), 0.04, 0.52, k * meia(0.5)); g.add(r); }
  return g;
}
function rodaDeMadeira(g, m, ferro, x, y, z, r) { add(g, new THREE.TorusGeometry(r, 0.04, 10, 48), m, x, y, z); add(g, new THREE.TorusGeometry(r + 0.04, 0.014, 8, 48), ferro, x, y, z);
  add(g, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 16), m, x, y, z).rotation.x = Math.PI / 2; add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.17, 12), ferro, x, y, z).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(g, tubo([[x, y, z], [x + Math.cos(a) * r / 2, y + Math.sin(a) * r / 2, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z]], 0.02, 4), m); } }
export function carroca() {
  const g = new THREE.Group(), m = madeira('#8a5528', 41), escura = madeira('#5c3516', 42), ferro = std('#34373b', 0.45, 0.85);
  for (let i = 0; i < 6; i++) add(g, chanfro(1.7, 0.05, 0.155, 0.012), m, 0, 0.62, -0.4 + i * 0.16);
  for (const z of [-0.49, 0.49]) { for (const y of [0.76, 0.93]) add(g, chanfro(1.72, 0.11, 0.035), m, 0, y, z); for (const x of [-0.83, -0.28, 0.28, 0.83]) add(g, chanfro(0.07, 0.46, 0.06), escura, x, 0.79, z * 1.05); }
  for (const y of [0.76, 0.93]) for (const x of [-0.86, 0.86]) add(g, chanfro(0.035, 0.11, 0.94), m, x, y, 0);
  for (const z of [-0.6, 0.6]) rodaDeMadeira(g, escura, ferro, -0.15, 0.48, z, 0.43);
  add(g, new THREE.CylinderGeometry(0.035, 0.035, 1.26, 14), ferro, -0.15, 0.48, 0).rotation.x = Math.PI / 2;
  for (const z of [-0.36, 0.36]) add(g, tubo([[0.6, 0.6, z], [1.35, 0.55, z * 1.05], [2.0, 0.42, z]], 0.035, 24), escura);
  add(g, tubo([[1.95, 0.43, -0.4], [2.0, 0.42, 0], [1.95, 0.43, 0.4]], 0.028), escura); add(g, tubo([[0.7, 0.6, 0.2], [0.82, 0.3, 0.22], [0.86, 0.02, 0.23]], 0.03, 12), escura);
  return g;
}
export function poco() {
  const g = new THREE.Group(), m = madeira('#6f4423', 51), telha = std('#9c4630', 0.75), corda = std('#c2a878', 0.95), ferro = std('#383b3f', 0.45, 0.85);
  let n = 5; const R = () => ((n = (n * 16807) % 2147483647) / 2147483647), pedras = ['#8d877c', '#a29b8d', '#777269'].map((c) => std(c, 0.95));
  for (let f = 0; f < 5; f++) for (let i = 0; i < 16; i++) { const a = (i + (f % 2) * 0.5) / 16 * Math.PI * 2, p = add(g, chanfro(0.23, 0.135, 0.17, 0.035), pedras[Math.floor(R() * 3)], Math.sin(a) * 0.6, 0.072 + f * 0.14, Math.cos(a) * 0.6); p.rotation.y = a + (R() - 0.5) * 0.08; p.scale.set(0.96 + R() * 0.08, 0.95, 0.9 + R() * 0.2); }
  add(g, new THREE.CircleGeometry(0.53, 40), std('#0d2430', 0.08, 0.6), 0, 0.28, 0).rotation.x = -Math.PI / 2;
  for (const x of [-0.63, 0.63]) add(g, chanfro(0.11, 1.35, 0.11, 0.02), m, x, 1.33, 0);
  add(g, new THREE.CylinderGeometry(0.06, 0.06, 1.38, 18), m, 0, 1.5, 0).rotation.z = Math.PI / 2;
  for (let i = 0; i < 9; i++) add(g, new THREE.TorusGeometry(0.066, 0.012, 8, 20), corda, -0.1 + i * 0.024, 1.5, 0).rotation.y = Math.PI / 2;
  add(g, tubo([[0, 1.45, 0.07], [0, 1.15, 0.07], [0, 0.98, 0.07]], 0.01, 8), corda);
  add(g, new THREE.CylinderGeometry(0.13, 0.1, 0.2, 20, 1, true), m, 0, 0.8, 0.07).material.side = THREE.DoubleSide; for (const [y, r] of [[0.73, 0.108], [0.87, 0.127]]) add(g, new THREE.TorusGeometry(r, 0.01, 8, 28), ferro, 0, y, 0.07).rotation.x = Math.PI / 2;
  add(g, tubo([[-0.125, 0.89, 0.07], [0, 1.0, 0.07], [0.125, 0.89, 0.07]], 0.008, 16), ferro); add(g, tubo([[0.69, 1.5, 0], [0.8, 1.5, 0], [0.82, 1.34, 0], [0.94, 1.34, 0]], 0.018, 24), ferro);
  for (const s of [-1, 1]) { const agua = new THREE.Group(); agua.position.set(0, 2.08, s * 0.28); agua.rotation.x = s * 0.62;
    for (let f = 0; f < 4; f++) for (let i = 0; i < 11; i++) add(agua, chanfro(0.142, 0.03, 0.22, 0.012), telha, -0.72 + i * 0.144 + (f % 2) * 0.03, f * 0.004, s * (-0.24 + f * 0.165)); g.add(agua); }
  add(g, new THREE.CylinderGeometry(0.045, 0.045, 1.6, 14), telha, 0, 2.25, 0).rotation.z = Math.PI / 2; for (const x of [-0.63, 0.63]) add(g, chanfro(0.08, 0.09, 0.85), m, x, 1.97, 0);
  return g;
}
export function bau() {
  const g = new THREE.Group(), m = madeira('#84481f', 61), ferro = std('#3a3d41', 0.42, 0.85), ouro = std('#d6a72c', 0.3, 0.9);
  for (const z of [-0.26, 0.26]) for (let i = 0; i < 3; i++) add(g, chanfro(0.86, 0.118, 0.03, 0.008), m, 0, 0.1 + i * 0.122, z);
  for (const x of [-0.43, 0.43]) add(g, chanfro(0.035, 0.37, 0.52, 0.008), m, x, 0.225, 0);
  for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * Math.PI, ripa = add(g, chanfro(0.88, 0.028, 0.098, 0.01), m, 0, 0.42 + Math.sin(a) * 0.255, Math.cos(a) * 0.265); ripa.rotation.x = Math.PI / 2 - a; }
  for (const x of [-0.445, 0.445]) { const s = new THREE.Shape(); s.absarc(0, 0, 0.27, 0, Math.PI); add(g, new THREE.ShapeGeometry(s), m, x, 0.42, 0).rotation.y = Math.PI / 2; m.side = THREE.DoubleSide; }
  for (const x of [-0.32, 0, 0.32]) { add(g, tubo(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [x, 0.42 + Math.sin(a) * 0.278, Math.cos(a) * 0.288]; }), 0.016, 40), ferro); for (const z of [-0.28, 0.28]) { add(g, chanfro(0.045, 0.37, 0.012, 0.004), ferro, x, 0.225, z); for (const y of [0.09, 0.22, 0.36]) parafuso(g, ouro, x, y, z * 1.03, 'z', 0.012); } }
  add(g, chanfro(0.9, 0.035, 0.575, 0.01), ferro, 0, 0.415, 0); add(g, chanfro(0.9, 0.045, 0.57, 0.012), ferro, 0, 0.035, 0);
  add(g, chanfro(0.11, 0.13, 0.025), ouro, 0, 0.38, 0.295); add(g, new THREE.CircleGeometry(0.016, 16), std('#0c0c0c', 1), 0, 0.385, 0.31); add(g, chanfro(0.012, 0.035, 0.004, 0.001), std('#0c0c0c', 1), 0, 0.362, 0.309);
  for (const x of [-0.455, 0.455]) add(g, new THREE.TorusGeometry(0.06, 0.012, 8, 28), ferro, x, 0.25, 0).rotation.y = Math.PI / 2;
  return g;
}
export function relogio() { // relógio de pêndulo
  const g = new THREE.Group(), m = madeira('#5a2f14', 71), ouro = std('#d2a53a', 0.25, 0.92), preto = std('#17110d', 0.5);
  add(g, chanfro(0.56, 0.3, 0.34, 0.025), m, 0, 0.15, 0); add(g, chanfro(0.4, 1.06, 0.25, 0.018), m, 0, 0.83, 0); add(g, chanfro(0.54, 0.52, 0.32, 0.025), m, 0, 1.62, 0);
  for (const [y, w] of [[0.31, 0.58], [1.36, 0.58], [1.9, 0.62]]) add(g, chanfro(w, 0.045, 0.37, 0.018), m, 0, y, 0);
  add(g, tubo([[-0.3, 1.93, 0.14], [-0.13, 2.02, 0.14], [0, 2.09, 0.14], [0.13, 2.02, 0.14], [0.3, 1.93, 0.14]], 0.03), m); bola(g, 0.04, ouro, 0, 2.14, 0.14);
  for (const x of [-0.23, 0.23]) add(g, torno([[0, 0], [0.028, 0], [0.018, 0.04], [0.022, 0.4], [0.03, 0.44], [0, 0.46]], 16), ouro, x, 1.39, 0.17);
  const face = document.createElement('canvas'); face.width = face.height = 256; const c = face.getContext('2d'); c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill(); c.fillStyle = '#241726'; c.font = 'bold 22px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; c.fillText(t, 128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); });
  c.strokeStyle = '#241726'; c.lineCap = 'round'; for (const [a, l, w] of [[-2.62, 55, 8], [-0.52, 82, 5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); c.stroke(); }
  const t = new THREE.CanvasTexture(face); t.colorSpace = THREE.SRGBColorSpace; add(g, new THREE.CircleGeometry(0.17, 48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }), 0, 1.62, 0.165); add(g, new THREE.TorusGeometry(0.178, 0.018, 10, 48), ouro, 0, 1.62, 0.168); bola(g, 0.012, ouro, 0, 1.62, 0.172);
  add(g, chanfro(0.23, 0.78, 0.012), preto, 0, 0.84, 0.127); add(g, tubo([[0, 1.2, 0.145], [0.025, 0.9, 0.145], [0.06, 0.66, 0.145]], 0.008, 16), ouro); const d = add(g, new THREE.CylinderGeometry(0.068, 0.068, 0.02, 32), ouro, 0.065, 0.62, 0.145); d.rotation.x = Math.PI / 2;
  for (const x of [-0.128, 0.128]) add(g, chanfro(0.022, 0.82, 0.03), ouro, x, 0.84, 0.135);
  return g;
}
export function abajur() {
  const g = new THREE.Group(), latao = std('#b98d34', 0.28, 0.92), seda = tecido('#e9d6a8'); seda.side = THREE.DoubleSide; seda.emissive = new THREE.Color('#7a5a20'); seda.emissiveIntensity = 0.45;
  add(g, torno([[0, 0], [0.16, 0], [0.165, 0.02], [0.12, 0.04], [0.05, 0.07], [0.03, 0.1], [0.075, 0.16], [0.085, 0.21], [0.05, 0.27], [0.018, 0.3], [0.018, 0.42], [0.03, 0.43], [0, 0.44]]), latao);
  add(g, torno([[0.23, 0.36], [0.215, 0.42], [0.17, 0.52], [0.13, 0.6], [0.115, 0.63]], 48), seda); for (const [y, r] of [[0.36, 0.232], [0.63, 0.116]]) add(g, new THREE.TorusGeometry(r, 0.008, 8, 48), latao, 0, y, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; bola(g, 0.007, latao, Math.cos(a) * 0.23, 0.335, Math.sin(a) * 0.23); }
  bola(g, 0.018, latao, 0, 0.66, 0); add(g, tubo([[0.04, 0.4, 0.05], [0.06, 0.33, 0.07], [0.062, 0.27, 0.072]], 0.003, 12), latao); bola(g, 0.01, latao, 0.062, 0.26, 0.072);
  return g;
}
export const OBJETOS = { banco, lixeira, hidrante, poste, pilarete, cadeira, mesa, barril, caixote, vaso, cama, sofa, geladeira, bicicleta, barco, carroca, poco, bau, relogio, abajur };
