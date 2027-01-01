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
export const OBJETOS = { banco, lixeira, hidrante, poste, pilarete, cadeira, mesa, barril, caixote, vaso };
