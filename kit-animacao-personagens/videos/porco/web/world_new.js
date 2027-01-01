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
add(lbl(['CÂMARA MUNICIPAL'], 1024, 128, '#f1ead8', '#241726'), null, 0, 0, 0, camara);
{ const pl = new THREE.Mesh(new THREE.PlaneGeometry(15, 1.15), lbl(['CÂMARA MUNICIPAL'], 1024, 128, '#f1ead8', '#241726')); pl.position.set(0, 9.95, 10.82); camara.add(pl); }
{ const sh = new THREE.Shape(); sh.moveTo(-14, 0); sh.lineTo(14, 0); sh.lineTo(0, 3.4); sh.closePath();
  add(new THREE.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false }), M.marbleTop, 0, 10.7, 7, camara); }
add(tbox(3.6, 5.4, 0.5, 2), MX.dark, 0, 1.2 + 2.7, 7.05, camara);
add(tbox(4.4, 0.5, 0.7, 2), M.marbleTop, 0, 1.2 + 5.6, 7.1, camara);
add(box(0.12, 5.4, 0.1), M.bronze, 0, 3.9, 7.35, camara);
const flags = [];
for (const x of [-12, 12]) { add(cyl(0.08, 0.08, 6, 8), M.wood, x, 15, 3, camara);
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6, 10, 4), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(flagCanvas(x < 0 ? ['#ffffff', '#c23b3b', '#241726'] : ['#c23b3b', '#ffffff', '#c23b3b'])), side: THREE.DoubleSide }));
  fm.position.set(x + 1.4, 17.2, 3); fm.castShadow = true; fm.userData.base = fm.geometry.attributes.position.array.slice(); camera_ = 0; camara.add(fm); flags.push(fm); }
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
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.0), lbl(['ZOOLÓGICO'], 768, 96, '#2f6b45', '#ffffff')); pl.position.set(0, 5.4, 14.92); zg.add(pl); }
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.95), lbl(['CACARECO'], 384, 150, '#f6ecd2', '#241726', { border: '#8a5a3a', bw: 12 })); pl.position.set(-3, 1.12, 9.12); zg.add(pl); }
  for (let i = 0; i < 6; i++) { const t = add(cyl(0.3, 0.4, 3, 8), M.trunk, -16 + i * 6, 1.5, 17, zg); add(new THREE.SphereGeometry(2.2, 10, 8), M.bush, -16 + i * 6, 4.2, 17, zg); }
}
// ---- counting hall ----
const HX = -100;
{ const hg = new THREE.Group(); hg.position.set(HX, 0, 0); world.add(hg);
  add(tbox(46, 7, 0.5, 6), M.plaster2, 0, 3.5, -10.25, hg); add(tbox(46, 7, 0.5, 6), M.plaster2, 0, 3.5, 10.25, hg);
  for (const sx of [-1, 1]) add(tbox(0.5, 7, 20, 6), M.plaster2, sx * 23, 3.5, 0, hg);
  add(tbox(46.5, 0.4, 20.5, 6), MX.cream, 0, 7.2, 0, hg);
  for (let i = -3; i <= 3; i++) for (const z of [-5, 3]) add(cyl(0.7, 0.7, 0.12, 16), MX.lamp, i * 6, 6.95, z, hg, { cast: false });
  add(tbox(0.5, 0.35, 20, 4), M.beam, -23, 1.4, 0, hg);
  // tally board
  add(tbox(27, 10, 0.3, 4), MX.board, 0, 5.3, -9.7, hg);
  add(tbox(27.6, 0.4, 0.5, 4), M.beam, 0, 10.5, -9.6, hg);
  const dc = document.createElement('canvas'); dc.width = 1024; dc.height = 256; window.__tally = { c: dc, t: P.tex(dc), n: -1 };
  const dm = new THREE.Mesh(new THREE.PlaneGeometry(13, 3.25), new THREE.MeshBasicMaterial({ map: window.__tally.t })); dm.position.set(0, 8.2, -9.52); hg.add(dm);
  window.__bars = [];
  const mkBar = (x, h, mat, name, labelLines, lw = 3.2) => { const b = add(tbox(1.4, 1, 1.4, 2), mat, x, 0, -8.8, hg); b.scale.y = 0.001; b.userData.h = h; b.position.y = 0;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw * 0.5), lbl(labelLines, 512, 256, '#f6ecd2', '#241726', { border: '#241726', bw: 10 })); pl.position.set(x, h + 0.55 + lw * 0.25, -8.0); hg.add(pl); pl.visible = false;
    window.__bars.push({ b, pl, name }); return b; };
  [0.64, 0.5, 0.45, 0.4, 0.35].forEach((h, i) => mkBar(-10.5 + i * 1.9, h, MX.bar1, 'h' + i, i === 0 ? ['MELHOR', 'HUMANO', '~10 MIL'] : [`CANDIDATO ${i + 1}`], i === 0 ? 2.4 : 1.7));
  mkBar(1.8, 6.08, MX.bar2, 'party', ['PARTIDO MAIS', 'VOTADO', '~95 MIL'], 3.4);
  mkBar(6.8, 6.4, MX.bar3, 'rhino', ['CACARECO', '~100 MIL'], 3.4);
  // counting table, ballots, urnas
  add(tbox(16, 0.9, 2.4, 2), M.wood, 0, 0.45, -3.2, hg); add(tbox(16.4, 0.1, 2.8, 2), M.beam, 0, 0.92, -3.2, hg);
  for (let i = 0; i < 9; i++) add(tbox(0.7, 0.12 + (i % 3) * 0.1, 0.9, 1), MX.paper, -6.6 + i * 1.65 + ((i * 7) % 3) * 0.1, 1.05 + (i % 3) * 0.05, -3.4 + ((i % 2) - 0.5) * 0.7, hg);
  for (const [ux, uz] of [[-9.5, -3.2], [9.6, -3.2], [-4, 0.6], [4.5, 0.9]]) { add(tbox(0.95, 1.2, 0.95, 1), MX.urna, ux, 0.6, uz, hg); add(tbox(1.05, 0.12, 1.05, 1), MX.dark, ux, 1.22, uz, hg); add(box(0.5, 0.04, 0.06), MX.paper, ux, 1.29, uz, hg, { cast: false }); }
  // judge bench
  add(tbox(5.4, 1.25, 1.7, 2), M.wood, -17, 0.62, 3.6, hg); add(tbox(5.8, 0.12, 2.0, 2), M.beam, -17, 1.28, 3.6, hg);
  add(tbox(6, 3.2, 0.4, 3), M.beam, -17, 1.6, 0.7, hg);
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), lbl(['JUSTIÇA ELEITORAL'], 768, 150, '#2c2a36', '#f2c14e')); pl.position.set(-17, 0.75, 4.47); hg.add(pl); }
  add(tbox(1.0, 0.18, 0.9, 1), MX.paper, -17.4, 1.43, 3.7, hg); add(tbox(0.9, 0.3, 0.8, 1), MX.paper, -17.4, 1.55, 3.7, hg); add(tbox(0.9, 0.4, 0.8, 1), MX.paper, -17.4, 1.65, 3.7, hg);
  for (const sx of [-1, 1]) { add(cyl(0.05, 0.05, 4, 6), M.wood, -17 + sx * 3.5, 2.0, 0.9, hg); const fm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(flagCanvas(sx < 0 ? ['#2f9e6a', '#f2c14e', '#2f9e6a'] : ['#c23b3b', '#ffffff', '#c23b3b'], true)), side: THREE.DoubleSide })); fm.position.set(-17 + sx * 3.5 + 0.9, 3.5, 0.9); hg.add(fm); }
  // rubber stamp
  window.__stamp = new THREE.Group(); window.__stamp.position.set(HX - 17.0, 1.34, 3.6); world.add(window.__stamp);
  add(tbox(0.9, 0.3, 0.7, 1), MX.dark, 0, 0.15, 0, window.__stamp); add(cyl(0.12, 0.12, 0.7, 8), M.wood, 0, 0.65, 0, window.__stamp); add(new THREE.SphereGeometry(0.2, 10, 8), M.wood, 0, 1.05, 0, window.__stamp);
}
// ---- cars ----
const carList = [];
const car = (col, x0, v, z, dir) => { const g = new THREE.Group(); world.add(g); const cm = toon({ color: col });
  add(tbox(4.4, 0.75, 1.9, 2), cm, 0, 0.8, 0, g); add(tbox(2.3, 0.75, 1.7, 2), cm, -0.2, 1.52, 0, g); add(tbox(2.35, 0.55, 1.72, 2), MX.glass, -0.2, 1.55, 0, g, { cast: false });
  add(tbox(0.3, 0.3, 1.9, 1), M.bronze, 2.25, 0.7, 0, g); add(tbox(0.3, 0.3, 1.9, 1), M.bronze, -2.25, 0.7, 0, g);
  for (const wx of [-1.4, 1.4]) for (const wz of [-0.95, 0.95]) { const w = add(cyl(0.42, 0.42, 0.3, 14), MX.dark, wx, 0.42, wz, g); w.rotation.x = Math.PI / 2; }
  g.userData = { x0, v, z, dir }; carList.push(g); return g; };
[['#c23b3b', -80, 0.16, 29], ['#3d7fd1', 20, 0.2, 29], ['#f2c14e', 70, 0.14, 29], ['#2f9e6a', -20, -0.18, 33], ['#e8e0d0', 40, -0.15, 33], ['#8a5da8', -70, -0.2, 33]].forEach(([c, x, v, z]) => car(c, x, v, z, v > 0 ? 1 : -1));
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
  [[-26, -12], [-14, -13], [-2, -14], [10, -12], [22, -13], [34, -12], [-8, 11], [18, 12], [-30, 10], [38, 11]].forEach(([x, z], i) => palm(x, z, 6 + (i % 3), 0.2 * (i % 2 ? 1 : -1)));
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
  for (let i = 0; i < 20; i++) { const a = rt() * Math.PI * 2, d = 260 + rt() * 200; const h = add(new THREE.SphereGeometry(40 + rt() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.5 + rt() * 0.3; }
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

