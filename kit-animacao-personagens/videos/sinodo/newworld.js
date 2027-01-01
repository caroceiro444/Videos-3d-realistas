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
  add(tbox(32, 15, 0.6, 6), M.plaster2, 0, 7.5, -11, g); add(tbox(0.6, 15, 30, 6), M.plaster2, -16, 7.5, 0, g); add(tbox(0.6, 15, 30, 6), M.plaster2, 16, 7.5, 0, g);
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
  for (const s of [-1, 1]) for (const z of [-4, -1, 2, 5]) { add(tbox(2.0, 0.5, 2.4, 1), M.wood, s * 5.6, 0.25, z, g); add(tbox(0.2, 1.1, 2.4, 1), DKW, s * 6.5 + (s > 0 ? 0.3 : -0.3), 0.8, z, g); }
  // podium (defense) in front of the dais
  add(tbox(1.0, 1.1, 0.7, 1), M.wood, 0, 0.55, -2.2, g); add(tbox(1.2, 0.1, 0.9, 1), DKW, 0, 1.15, -2.3, g);
  for (const s of [-1, 1]) torchPost(g, s * 6.5, -9, 3.2);
}

// ---------- TIBER (quay + river) ----------
{ const g = GRP(TX);
  add(tbox(120, 3.0, 80, 4), M.stone, -63, 1.5, 0, g);                       // quay (top y=3)
  add(tbox(120, 0.06, 80, 3), MX.pave, -63, 3.02, 0, g, { cast: false });
  add(tbox(160, 0.3, 160, 12), WATER, 70, 0.1, 0, g, { cast: false });
  add(tbox(0.4, 0.9, 80, 2), M.stone, -3.2, 3.45, 0, g);                      // parapet (gap handled by camera)
  add(tbox(120, 0.6, 160, 8), M.stone, 140, 1.5, 0, g);                       // far bank
  for (let i = 0; i < 9; i++) { const x = 40 + i * 9, h = 5 + (i * 7) % 5; add(tbox(7, h, 6, 3), i % 2 ? MX.fac1 : MX.fac3, x, h / 2 + 1.5, -28 + (i % 3) * 14, g); add(tbox(7.4, 0.4, 6.4, 1), TERRA, x, h + 1.7, -28 + (i % 3) * 14, g); }
  // bridge in the distance
  add(tbox(60, 0.8, 5, 3), M.stone, 70, 4.2, -42, g); for (let i = 0; i < 4; i++) add(tbox(3, 4, 5, 2), M.stone, 46 + i * 16, 2, -42, g);
  for (let i = 0; i < 7; i++) { const z = -30 + i * 9; add(cyl(0.2, 0.3, 3, 6), M.trunk, -9, 4.5, z, g); add(new THREE.ConeGeometry(1.2, 5, 7), CYP, -9, 6.5, z, g); }
}

// ---------- PLAZA (gate, crowd) ----------
{ const g = GRP(PX);
  add(tbox(80, 0.1, 60, 4), MX.pave, 0, -0.03, 0, g, { cast: false });
  add(tbox(46, 9, 1.6, 4), M.stone, 0, 4.5, -14, g); add(tbox(6, 6, 1.8, 1), DARK, 0, 3, -14, g); add(cyl(3, 3, 1.8, 18), DARK, 0, 6, -14, g).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { add(tbox(2.4, 11.5, 2.4, 2), M.stone, s * 4.6, 5.75, -14, g); add(tbox(3, 0.5, 3, 1), GOLD, s * 4.6, 11.7, -14, g); }
  for (const [x, w, h, m] of [[-24, 8, 7, MX.fac1], [-16, 7, 9, MX.fac3], [16, 7, 8, MX.fac4], [24, 8, 6, MX.fac5], [-32, 8, 6, MX.fac2], [32, 8, 7, MX.fac1]]) { add(tbox(w, h, 5, 3), m, x, h / 2, -10, g); add(tbox(w + 0.5, 0.5, 5.5, 1), TERRA, x, h + 0.25, -10, g); }
  for (const s of [-1, 1]) for (const z of [-6, 2]) torchPost(g, s * 11, z, 3);
  add(cyl(0.7, 0.9, 6, 12), M.marble, -10, 3, -4, g); add(tbox(1.8, 0.4, 1.8, 1), GOLD, -10, 6.2, -4, g);
}

// ---------- CELL ----------
{ const g = GRP(CX);
  add(tbox(14, 0.1, 12, 3), M.stone, 0, -0.03, 0, g, { cast: false });
  add(tbox(14, 8, 0.6, 3), M.stone, 0, 4, -5, g); add(tbox(0.6, 8, 12, 3), M.stone, -7, 4, 0, g); add(tbox(0.6, 8, 12, 3), M.stone, 7, 4, 0, g);
  add(tbox(14, 0.5, 12, 3), M.stone, 0, 8.3, 0, g, { cast: false });
  add(tbox(1.6, 1.8, 0.2, 1), GLOW, 3.6, 5, -4.65, g, { cast: false });
  for (let i = -2; i <= 2; i++) add(tbox(0.08, 1.9, 0.12, 1), IRON, 3.6 + i * 0.3, 5, -4.55, g);
  add(tbox(2.6, 0.45, 1.1, 1), M.wood, -2.6, 0.22, -3.8, g); add(tbox(2.5, 0.12, 1.0, 1), MX.hay, -2.6, 0.5, -3.8, g);
  add(cyl(0.3, 0.25, 0.5, 8), M.wood, 3.4, 0.25, -3.6, g);
  for (let i = -9; i <= 9; i++) add(cyl(0.05, 0.05, 4.5, 6), IRON, i * 0.36, 2.25, 1.8, g);
  add(tbox(7, 0.1, 0.1, 1), IRON, 0, 0.8, 1.8, g); add(tbox(7, 0.1, 0.1, 1), IRON, 0, 3.6, 1.8, g);
  for (const s of [-1, 1]) torchPost(g, s * 6.2, -4.2, 3.4);
}

// ---------- CRYPT ----------
const crypt = GRP(RX);
{ const g = crypt;
  add(tbox(16, 0.1, 14, 3), M.stone, 0, -0.03, 0, g, { cast: false });
  add(tbox(16, 7, 0.6, 3), M.stone, 0, 3.5, -6, g); add(tbox(0.6, 7, 14, 3), M.stone, -8, 3.5, 0, g); add(tbox(0.6, 7, 14, 3), M.stone, 8, 3.5, 0, g);
  add(tbox(16, 0.5, 14, 3), M.stone, 0, 7.3, 0, g, { cast: false });
  for (const s of [-1, 1]) { add(tbox(1.2, 7, 1.2, 1), M.stone, s * 4.2, 3.5, -5.2, g); torchPost(g, s * 6.8, -5.4, 3.2); }
  add(tbox(2.6, 1.0, 1.2, 1), M.stone, 0, 0.5, 0, g);            // sarcophagus
  window.__lid = add(tbox(2.8, 0.28, 1.3, 1), M.marbleTop, 0, 1.14, 0, g);
  for (const x of [-5.4, 5.4]) add(tbox(0.9, 0.9, 0.9, 1), MX.crate, x, 0.45, -3.5, g);
}
