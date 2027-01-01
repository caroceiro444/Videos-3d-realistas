// ===================== Ratos de Autun (tribunal, campo, vila) =====================
const GOLD = toon({ color: '#d9a845' }), RED = toon({ color: '#8c2230' }), DKW = toon({ color: '#4a3020' }), CREAM = toon({ color: '#e9dcc0' });
const FLAME = new THREE.MeshBasicMaterial({ color: '#ff9a2f' }), GLOW = new THREE.MeshBasicMaterial({ color: '#ffe9b0' }), DARK = toon({ color: '#16121a' });
const BAR = toon({ color: '#d9b34a' }), BARH = toon({ color: '#f1c85a' }), BAREG = toon({ color: '#8a6a3a' }), TERRA = toon({ color: '#b8683c' }), BARNR = toon({ color: '#a8402e' }), GRN = toon({ color: '#7a8f3a' });
const HX = 0, FX = 300, VX = 600;
const GRP = (x) => { const g = new THREE.Group(); g.position.set(x, 0, 0); world.add(g); return g; };
const torchPost = (g, x, z, h = 2.6) => { add(cyl(0.06, 0.08, h, 6), M.wood, x, h / 2, z, g); add(new THREE.ConeGeometry(0.18, 0.5, 6), FLAME, x, h + 0.2, z, g, { cast: false }); };
add(tbox(4000, 1, 400, 12), MX.grass2, 600, -0.55, 0, world, { cast: false });
window.__lid = { position: {}, rotation: {} };

// ---------- COURT ----------
{ const g = GRP(HX);
  add(tbox(26, 0.1, 24, 3), MX.floor, 0, -0.03, 0, g, { cast: false });
  add(tbox(26, 11, 0.6, 5), M.stone, 0, 5.5, -10, g, { cast: false }); add(tbox(0.6, 11, 24, 5), M.stone, -13, 5.5, 0, g, { cast: false }); add(tbox(0.6, 11, 24, 5), M.stone, 13, 5.5, 0, g, { cast: false });
  add(tbox(26, 2.2, 0.2, 4), M.wood, 0, 1.1, -9.6, g, { cast: false });
  add(tbox(26, 0.5, 24, 4), M.beam, 0, 10.4, 0, g, { cast: false }); for (let i = -3; i <= 3; i++) add(tbox(0.5, 0.5, 24, 1), DKW, i * 3.6, 10, 0, g, { cast: false });
  for (const s of [-1, 1]) for (const z of [-5, 2]) add(tbox(0.2, 5, 2.2, 1), GLOW, s * 12.6, 5.5, z, g, { cast: false });
  add(tbox(3.4, 0.03, 16, 3), RED, 0, 0.035, 2, g, { cast: false });
  add(tbox(9, 0.8, 3.4, 2), M.wood, 0, 0.4, -7.8, g); add(tbox(8.4, 0.75, 0.35, 1), DKW, 0, 1.18, -6.1, g);
  add(tbox(7, 6, 0.15, 1), RED, 0, 4.4, -9.3, g); add(tbox(0.5, 3.4, 0.2, 1), GOLD, 0, 6.2, -9.2, g); add(tbox(2.2, 0.5, 0.2, 1), GOLD, 0, 7.0, -9.2, g);
  add(tbox(3.8, 0.4, 2.8, 1), M.wood, 3.6, 0.2, -2.7, g);
  add(tbox(3.9, 0.1, 0.14, 1), DKW, 3.6, 0.95, -1.35, g); add(tbox(0.14, 0.1, 2.8, 1), DKW, 1.7, 0.95, -2.7, g);
  for (let i = -2; i <= 2; i++) add(cyl(0.05, 0.05, 0.55, 6), DKW, 3.6 + i * 0.8, 0.68, -1.35, g);
  add(tbox(1.0, 1.1, 0.8, 1), M.wood, -3.0, 0.55, -2.6, g); add(tbox(1.25, 0.1, 1.0, 1), DKW, -3.0, 1.15, -2.7, g);
  for (const s of [-1, 1]) for (const z of [1.4, 3.8]) add(tbox(2.4, 0.5, 1.0, 1), M.wood, s * 4.4, 0.25, z, g);
  for (const s of [-1, 1]) torchPost(g, s * 5.4, -9, 3.2);
}
// ---------- FIELD ----------
{ const g = GRP(FX);
  add(tbox(120, 0.1, 80, 3), GRN, 0, -0.03, -20, g, { cast: false });
  add(tbox(40, 0.04, 16, 2), BAREG, 0, 0.03, -3.4, g, { cast: false });
  for (let r = 0; r < 8; r++) { const z = -7.5 - r * 1.5; add(tbox(34, 0.9, 0.6, 2), BAR, 0, 0.45, z, g); for (let i = -16; i <= 16; i += 1.1) add(new THREE.ConeGeometry(0.2, 0.7, 5), BARH, i + (r % 2) * 0.5, 1.2, z, g, { cast: false }); }
  add(tbox(8, 5, 6, 3), BARNR, -11, 2.5, -14, g); add(tbox(8.6, 0.5, 6.6, 1), DKW, -11, 5.3, -14, g);
  for (let i = 0; i < 4; i++) add(cyl(0.7, 0.7, 0.9, 12), MX.hay, -4 + i * 1.8, 0.45, -5.2, g).rotation.z = 0.0;
  for (let i = 0; i < 10; i++) { add(cyl(0.07, 0.07, 1.0, 5), DKW, -7 + i * 1.7, 0.5, 4.6, g); }
  add(tbox(17, 0.12, 0.1, 1), DKW, 1.7, 0.85, 4.6, g);
}
// ---------- VILLAGE ----------
{ const g = GRP(VX);
  add(tbox(70, 0.1, 50, 4), MX.pave, 0, -0.03, 0, g, { cast: false });
  add(tbox(14, 9, 3, 4), M.stone, 0, 4.5, -13, g); add(tbox(3.4, 4.6, 0.4, 1), DARK, 0, 2.3, -11.4, g); add(cyl(1.7, 1.7, 0.4, 18), DARK, 0, 4.6, -11.4, g).rotation.x = Math.PI / 2;
  add(tbox(3.6, 14, 3.4, 3), M.stone, -8.4, 7, -13, g); add(tbox(0.4, 2.2, 0.4, 1), GOLD, 0, 10, -13, g); add(tbox(1.4, 0.4, 0.4, 1), GOLD, 0, 10.2, -13, g);
  add(tbox(1.8, 2.3, 0.1, 1), MX.paper, 3.1, 2.7, -11.4, g); add(cyl(0.15, 0.15, 0.06, 10), RED, 3.1, 2.1, -11.3, g).rotation.x = Math.PI / 2;
  for (let i = -3; i <= 3; i++) { const x = i * 4.6; add(tbox(4.2, 3.6, 3.2, 3), [MX.fac1, MX.fac3, MX.fac4, MX.fac5][(i + 3) % 4], x, 1.8, -6.6, g); add(tbox(4.7, 0.5, 3.7, 1), TERRA, x, 3.85, -6.6, g); }
  for (const [x, w, h, m] of [[-16, 7, 8, MX.fac2], [-9, 6, 6, MX.fac1], [9, 6, 6, MX.fac4], [16, 7, 8, MX.fac3]]) { add(tbox(w, h, 5, 3), m, x, h / 2, -2, g); add(tbox(w + 0.5, 0.5, 5.5, 1), TERRA, x, h + 0.25, -2, g); }
  for (const s of [-1, 1]) torchPost(g, s * 4.4, -9.5, 3);
  add(tbox(3, 0.8, 1.6, 1), M.wood, 6.4, 0.7, 1.4, g); for (const s of [-1, 1]) add(cyl(0.5, 0.5, 0.15, 12), DKW, 6.4 + s * 1.0, 0.5, 2.2, g).rotation.x = Math.PI / 2;
}
