const PT = typeof location !== 'undefined' && (location.hash || '').includes('pt');
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.dead = { eye: ["dash", "dash"], brow: [-1, 1], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  pol1: { tunic: "#2f3b52", skin: "#f5c9a0", hair: "#cfcfcf", stout: true, tie: "#b8282b", moustache: "#cfcfcf" },
  pol2: { tunic: "#4a3a33", skin: "#f1c19a", hat: "tophat", stout: true, tie: "#d9a845", moustache: "#2b211c" },
  pol3: { tunic: "#26323a", skin: "#e9bd96", hair: "#1e1714", tie: "#3d7a4a" },
  jorn: { tunic: "#8b7a5a", skin: "#f5c9a0", cap: "#5c4a30", tie: "#1f3a5c" },
  juiz: { tunic: "#1c1c24", skin: "#f3d6bb", hair: "#e8e8e8", stout: true, toga: "#f4f4f4" },
  citD: { tunic: "#a33b3b", skin: "#a97650", hair: "#2a1a10" },
  citE: { tunic: "#e6c34a", skin: "#8a5a3b", cap: "#2d4a6b" },
  citF: { tunic: "#f1ead8", dress: "#3f7fb0", skin: "#f0c8a0", hair: "#d8c9b0" },
  citG: { tunic: "#6b4f9a", skin: "#d9a67a", hair: "#1a1410", stout: true },
  zela: { tunic: "#5b7a3a", skin: "#f5c9a0", cap: "#3b5226", moustache: "#4a3020" },
  guarda: { tunic: "#2c4a7a", skin: "#d9a67a", cap: "#2c4a7a", moustache: "#241a14", stout: true },
  fazend: { tunic: "#4f78b0", skin: "#f1c19a", cap: "#d8bf62", moustache: "#6b4a2a", stout: true, apron: "#3a5a8a" },
  redc: { tunic: "#c0272d", skin: "#f1c9a2", cap: "#23232b", moustache: "#8a5a2b", tie: "#f4f1e6" },
  redc2: { tunic: "#b8222a", skin: "#e6b98f", cap: "#23232b", moustache: "#2b1d14", tie: "#f4f1e6" },
  brOff: { tunic: "#a81f26", skin: "#f3c9a4", cap: "#17171d", moustache: "#d9d9d9", stout: true, tie: "#d9a845" },
  usSol: { tunic: "#2c4c8c", skin: "#f1c19a", cap: "#1c2f5c", moustache: "#3a2a1a", tie: "#f4f1e6" },
  usSol2: { tunic: "#2f5296", skin: "#d9a67a", cap: "#1c2f5c", tie: "#f4f1e6" },
  usCap: { tunic: "#27447f", skin: "#f1c19a", cap: "#14224a", moustache: "#cfcfcf", stout: true, tie: "#d9a845" },
  arb: { tunic: "#2a2a32", skin: "#f3d6bb", hat: "tophat", beard: "#e6e3dc", brows: "#e6e3dc", stout: true, tie: "#b8282b" },
  juiz: { tunic: "#2a2030", dress: "#2a2030", toga: "#c01e2a", skin: "#f1c19a", cap: "#c01e2a", beard: "#cfcfcf", brows: "#cfcfcf", stout: true },
  adv: { tunic: "#1f1f2e", dress: "#1f1f2e", toga: "#f4efe0", skin: "#f3d6bb", cap: "#1f1f2e", moustache: "#3a2a20" },
  priest: { tunic: "#3a2a20", dress: "#3a2a20", toga: "#d9a845", skin: "#f5c9a0", hair: "#6b5a4a" },
  moto: { tunic: "#c25a2e", skin: "#e8bd94", cap: "#4a3020" },
  papa: { tunic: "#f4efe0", dress: "#f6f1e2", toga: "#d9a845", skin: "#f1c19a", moustache: "#2b211c", stout: true, mitre: ["#f7f2e4", "#d9a845"] },
  preso: { tunic: "#7a6a55", skin: "#f1c19a", moustache: "#2b211c", stout: true, hair: "#2b211c" },
  formo: { tunic: "#f4efe0", dress: "#f6f1e2", toga: "#d9a845", skin: "#b4c4a2", beard: "#e9e6dc", brows: "#e9e6dc", stout: true, mitre: ["#f7f2e4", "#d9a845"] },
  formoR: { tunic: "#f4efe0", dress: "#f6f1e2", toga: "#d9a845", skin: "#b4c4a2", beard: "#e9e6dc", brows: "#e9e6dc", stout: true },
  formoSh: { tunic: "#d8d2c0", dress: "#d8d2c0", skin: "#b4c4a2", beard: "#e9e6dc", brows: "#e9e6dc", stout: true },
  bispoA: { tunic: "#7b2f7a", dress: "#7b2f7a", toga: "#e9d9a0", skin: "#f1c19a", beard: "#d9d9d9", brows: "#d9d9d9", mitre: ["#e5d9f0", "#7b2f7a"] },
  bispoB: { tunic: "#a8282e", dress: "#a8282e", toga: "#e9d9a0", skin: "#d9a67a", moustache: "#2b1d14", stout: true, mitre: ["#f4e0dc", "#a8282e"] },
  bispoC: { tunic: "#2f6a5a", dress: "#2f6a5a", toga: "#e9d9a0", skin: "#f5c9a0", beard: "#6b5a4a", stout: true, mitre: ["#dcefe6", "#2f6a5a"] },
  diac: { tunic: "#f1ead8", dress: "#f1ead8", toga: "#b8282b", skin: "#f3d6bb", hair: "#4a3020" },
  diac2: { tunic: "#efe6cf", dress: "#efe6cf", toga: "#3d6aa8", skin: "#d9a67a", hair: "#1e1714", stout: true },
};


/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};


// ---- own cast: squarish "toast" heads, big glossy oval eyes, rosy cheeks, small nose, stubby mitten hands ----
const squish = (H) => { H.b = H.a * 0.84; H.nTop = 2.9; H.nBot = 3.0; H.egg = 0.02; H.noise = 0.01; return H; };
// ---- expressões extras (eye, brow [dentro, fora], mouth, extra = enfeites) ----
const X = (a, b, brow, mouth, ...extra) => ({ eye: [a, b], brow, mouth, extra });
Object.assign(FACE, {
  choro: X("squeeze", "squeeze", [-4, 2], "wave", "lagrimas"), choro_alto: X("squeeze", "squeeze", [-5, 3], "O", "cachoeira"),
  emocionado: X("dot", "dot", [-3, 1], "smile", "corado", "lagrimas"), apaixonado: X("small", "small", [-1, -2], "smileWide", "coracoes", "corado"),
  encantado: X("small", "small", [-3, -2], "O", "estrelas"), furioso: X("slit", "slit", [6, -4], "teeth", "vermelho", "veia"),
  vergonha: X("happy", "happy", [-3, 1], "wave", "corado", "corado", "gota"), nojo: X("slit", "lid", [4, 1], "wave", "verde"),
  medo: X("shock", "shock", [-5, 2], "wave", "palido", "gota"), pavor: X("shock", "shock", [-6, 3], "O", "palido", "gota", "riscos"),
  sono: X("dash", "dash", [1, 1], "dash", "zzz"), bocejo: X("squeeze", "squeeze", [-3, -1], "O", "zzz"),
  piscadela: X("dot", "happy", [-1, -2], "smirk"), debochado: X("lid", "lid", [2, -4], "smirk"),
  orgulhoso: X("happy", "happy", [-2, -3], "smirk", "brilho"), determinado: X("dot", "dot", [5, -3], "smirk", "brilho"),
  confuso: X("dot", "small", [-4, 2], "wave", "pergunta"), pensativo: X("lid", "lid", [-3, 2], "dash", "pontinhos"),
  triste: X("lid", "lid", [-5, 3], "frown"), gargalhada: X("squeeze", "squeeze", [-3, -3], "laugh", "corado", "lagrimas"),
  surpresa_boa: X("dot", "dot", [-4, -4], "O", "brilho", "corado"), enjoado: X("spiral", "spiral", [-2, 2], "wave", "verde", "gota"),
});
function enfeites(p, cx, cy, u, fx, lista) {
  const olho = (s) => fx + s * 17 * u, azul = "#6fc3ff";
  const gota = (x, y, r) => { taper(p, [x, y - r * 2.1], [x, y], 0.5 * u, r * 1.8, azul); p.ell(x, y, r, r, azul, 1.6 * u); };
  const estrela = (x, y, r, cor) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; taper(p, [x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], r * 0.72, 0.6 * u, cor); } p.dot(x, y, r * 0.36, cor); };
  for (const e of lista) {
    if (e === "lagrimas") for (const s of [-1, 1]) gota(olho(s) + s * 7 * u, cy + 17 * u, 4 * u);
    if (e === "cachoeira") for (const s of [-1, 1]) { taper(p, [olho(s) + s * 3 * u, cy + 3 * u], [olho(s) + s * 12 * u, cy + 42 * u], 5 * u, 11 * u, azul); gota(olho(s) + s * 16 * u, cy + 47 * u, 4.5 * u); }
    if (e === "coracoes") for (const s of [-1, 1]) { const x = olho(s), y = cy; for (const k of [-1, 1]) p.ell(x + k * 4.6 * u, y - 3 * u, 5.8 * u, 5.8 * u, "#ef2f5b", 0); taper(p, [x, y - u], [x, y + 11 * u], 20 * u, 0.6 * u, "#ef2f5b"); p.dot(x - 5 * u, y - 5 * u, 1.8 * u, "#ffffff"); }
    if (e === "estrelas") for (const s of [-1, 1]) estrela(olho(s), cy, 12.5 * u, "#ffc61a");
    if (e === "corado") for (const s of [-1, 1]) p.ell(olho(s) + s * 9 * u, cy + 15 * u, 10 * u, 6 * u, "#e8475f77", 0);
    if (e === "veia") { const x = cx + 34 * u, y = cy - 34 * u; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.stroke([[x + a * 9 * u, y + b * 3 * u], [x + a * 3 * u, y + b * 3 * u], [x + a * 3 * u, y + b * 9 * u]], 3.2 * u, "#d8202a"); }
    if (e === "vermelho") p.ell(cx, cy + 4 * u, 40 * u, 30 * u, "#e0202040", 0);
    if (e === "verde") p.ell(cx, cy + 14 * u, 36 * u, 22 * u, "#4f9d3a4d", 0);
    if (e === "palido") { p.ell(cx, cy - 6 * u, 40 * u, 24 * u, "#5a7fd04d", 0); for (let i = -2; i <= 2; i++) p.stroke([[fx + i * 7 * u, cy - 32 * u], [fx + i * 7 * u, cy - 21 * u]], 1.6 * u, "#33508f"); }
    if (e === "gota") gota(cx + 40 * u, cy - 14 * u, 5 * u);
    if (e === "riscos") for (const s of [-1, 1]) for (const k of [-1, 0, 1]) p.stroke([[cx + s * 52 * u, cy + k * 12 * u - 20 * u], [cx + s * 65 * u, cy + k * 19 * u - 22 * u]], 3 * u, INK);
    if (e === "brilho") { estrela(cx + 46 * u, cy - 30 * u, 9 * u, "#ffd84a"); estrela(cx - 48 * u, cy - 16 * u, 6 * u, "#ffd84a"); }
    if (e === "zzz") for (let i = 0; i < 3; i++) { const t = (5 + i * 2) * u, x = cx + (38 + i * 12) * u, y = cy - (26 + i * 16) * u; p.stroke([[x - t, y - t], [x + t, y - t], [x - t, y + t], [x + t, y + t]], 2.8 * u, INK); }
    if (e === "pergunta") { const x = cx + 46 * u, y = cy - 38 * u; p.stroke([[x - 7 * u, y - 7 * u], [x - 3 * u, y - 13 * u], [x + 5 * u, y - 13 * u], [x + 8 * u, y - 6 * u], [x, y + u], [x, y + 6 * u]], 4.5 * u, INK); p.dot(x, y + 14 * u, 3 * u, INK); }
    if (e === "pontinhos") for (let i = 0; i < 3; i++) p.dot(cx + (36 + i * 11) * u, cy - (28 + i * 9) * u, (2.5 + i) * u, INK);
  }
}
const ownFace = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  for (const side of [-1, 1]) {
    const x = fx + side * 17 * u, lx = x + look * 3 * u;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    if (kind === "dot" || kind === "small" || kind === "slit") {
      const k = kind === "dot" ? 1 : kind === "small" ? 0.75 : 0.5;
      p.ell(lx, cy, 7.5 * u * (kind === "slit" ? 1.1 : 1), 10 * u * k, INK, 0);
      if (kind !== "slit") { p.ell(lx + 2.4 * u, cy - 3.6 * u * k, 2.6 * u, 3 * u, "#ffffff", 0); p.dot(lx - 2.2 * u, cy + 3.4 * u * k, 1.2 * u, "#ffffff"); }
    } else if (kind === "lid") {
      p.ell(lx, cy - 1.5 * u, 7.5 * u, 8 * u, INK, 0, 0, 180);
      p.stroke([[x - 10 * u, cy - 1.5 * u], [x + 10 * u, cy - 1.5 * u]], 4.2 * u);
    } else eye(p, kind, x, cy, u, side, look, skin);
    const [dI, dO] = F.brow, by = cy - (brim ? 19 : 22) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4.5 * u);
    else taper(p, [x - side * 9.5 * u, by + dI * u], [x + side * 9.5 * u, by + dO * u], 7 * u, 3.4 * u);
    p.ell(x + side * 8 * u, cy + 15 * u, 7 * u, 4.2 * u, "#ee6f7a66", 0);
  }
  p.ell(fx + 1 * u * facing, cy + 9 * u, 5 * u, 4 * u, mul(skin, [0.95, 0.82, 0.78]), 2 * u);
  mouth(p, F.mouth, cx + 8 * u * facing, cy + 24 * u, u);
  if (moustache) for (const s of [-1, 1]) taper(p, [cx + 8 * u * facing + s * 2 * u, cy + 17 * u], [cx + 8 * u * facing + s * (stout ? 22 : 18) * u, cy + (stout ? 14 : 19) * u], stout ? 6.5 * u : 5.5 * u, 2 * u, moustache);
  if (expr === "nervous") p.ell(cx + 42 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
  if (F.extra) enfeites(p, cx, cy, u, fx, F.extra);
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = squish(headBlob(seed, 118, facing)), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.55 : 1.42, legsL = 1.3, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 7.2 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.45 * W) / 1.06 * (O.stout ? 1.1 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 6.8 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 7.4 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
      if (O.tie) p.poly([[tcx - 5 * u, chin + 0.05 * HH], [tcx + 5 * u, chin + 0.05 * HH], [tcx + 4 * u, chin + 0.38 * HH], [tcx, chin + 0.5 * HH], [tcx - 4 * u, chin + 0.38 * HH]], O.tie, 1.4 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.hat) hatOn(p, { hat: O.hat, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.mitre) { // mitre (pointed bishop's hat), optionally askew
    const mt = opts.mitreTilt || 0, A = H.a, B = H.b, by = hc - 0.72 * B;
    const pts = [[cx - 1.0 * A, by], [cx - 0.92 * A, by - 0.9 * B], [cx - 0.5 * A, by - 1.75 * B], [cx - 0.12 * A, by - 2.25 * B], [cx, by - 1.95 * B], [cx + 0.12 * A, by - 2.25 * B], [cx + 0.5 * A, by - 1.75 * B], [cx + 0.92 * A, by - 0.9 * B], [cx + 1.0 * A, by]];
    const g = p.g; g.save(); g.translate(cx, by); g.rotate(rad(mt)); g.translate(-cx, -by);
    p.poly(pts, O.mitre[0], 5 * u);
    p.poly([[cx - 1.0 * A, by], [cx + 1.0 * A, by], [cx + 1.0 * A, by - 0.34 * B], [cx - 1.0 * A, by - 0.34 * B]], O.mitre[1], 4 * u);
    p.stroke([[cx, by - 0.34 * B], [cx, by - 1.85 * B]], 7 * u, O.mitre[1]);
    p.stroke([[cx - 0.2 * A, by - 1.2 * B], [cx + 0.2 * A, by - 1.2 * B]], 5 * u, O.mitre[1]);
    g.restore();
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  ownFace(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (expr === "dead") for (const sd of [-1, 1]) { const ex = cx + 7 * u * facing + sd * 17 * u; p.stroke([[ex - 8 * u, hc - 8 * u], [ex + 8 * u, hc + 8 * u]], 3.6 * u); p.stroke([[ex - 8 * u, hc + 8 * u], [ex + 8 * u, hc - 8 * u]], 3.6 * u); }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = squish(headBlob(seed, 118, 0)), HH = 2 * H.b; return 975 - 1.3 * HH - 1.42 * HH - H.b; };

// ---------------- Cacareco: rhino, signs and effects ----------------
const txt = (p, s, x, y, size, fill = "#ffffff", stroke = INK, lw = 12) => {
  const g = p.g; g.save(); g.font = `900 ${size}px "Arial Black", "DejaVu Sans", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); g.restore();
};
/** Cacareco in profile, facing RIGHT. opts: jaw 0..1 (chewing), blink, ear (deg), sash, hay, happy, bob */
export const rhinoCard = (p, o = {}) => {
  const { jaw = 0, blink = 0, ear = 0, sash = false, hay = false, happy = false, bob = 0, tail = 0 } = o;
  const SK = "#a3a8b0", DK = "#7b818b", BL = "#c4c8ce", by = 740 - bob * 50;
  const leg = (x, w, col) => { p.poly(rrect(x, by + 40, x + w, 972, 30), col, 11); for (const k of [0.22, 0.5, 0.78]) p.ell(x + w * k, 960, 10, 9, "#d9d3c2", 5); };
  leg(168, 78, DK); leg(432, 74, DK);
  // tail
  p.stroke(curve([44, by - 20], [6 + tail * 8, by + 40], [24, by + 110]), 10, DK); p.dot(24, by + 116, 16, "#5e636c");
  // body
  const bp = ellPts(268, by, 238, 142, 0, 360, 0, 64);
  p.gradFill(bp, SK, DK, rad(-100));
  p.clip(bp, () => {
    p.ell(268, by + 118, 226, 70, BL, 0);
    p.stroke(curve([398, by - 120], [432, by - 10], [396, by + 130]), 9, DK);
    p.stroke(curve([140, by - 130], [104, by - 10], [140, by + 120]), 9, DK);
    p.stroke(curve([405, by - 70], [372, by - 5], [402, by + 70]), 5, DK);
    if (sash) { p.band([[150, by - 150], [392, by + 150]], "#d8467a", 54, 3); p.band([[150, by - 150], [392, by + 150]], "#f2c14e", 8, 0); p.dot(270, by, 20, "#f2c14e"); }
  });
  p.poly(bp, null, 12);
  leg(110, 84, SK); leg(386, 88, SK);
  // head: big wedge + muzzle
  p.ell(488, 782, 94, 100, SK, 12, 0, 360, -14);
  p.ell(540, 832 + jaw * 4, 46, 46, BL, 12);
  p.stroke(curve([506, 862 + jaw * 8], [540, 880 + jaw * 12], [578, 858 + jaw * 5]), 7, INK);
  if (happy) p.stroke(curve([512, 852], [546, 880], [580, 846]), 7, INK);
  if (hay) { for (let i = 0; i < 6; i++) p.stroke([[548 + i * 6, 868 + jaw * 8], [560 + i * 10, 910 + (i % 2) * 8 + jaw * 6]], 6, "#d9c15a"); }
  p.dot(572, 826, 5.5);
  // horns
  p.poly([[462, 722], [506, 730], [486, 662]], "#d6cdb4", 9);
  p.poly([[516, 756], [566, 768], [584, 646]], "#e0d6bb", 10);
  // ear + eye
  p.ell(428, 700, 22, 40, SK, 10, 0, 360, -24 + ear); p.ell(430, 704, 11, 24, "#e9a0a8", 0, 0, 360, -24 + ear);
  if (blink > 0.4) p.stroke([[508, 782], [528, 778]], 7); else { p.dot(520, 780, 11); p.dot(524, 775, 3.4, "#ffffff"); }
  p.stroke([[500, 760], [534, 752]], 7, DK);
};
export const fxLabel = (p, lines, o = {}) => {
  const { bg = "#f6ecd2", fg = INK, w = 520, h = 300, rot = 0 } = o; lines = [].concat(lines);
  const g = p.g; g.save(); g.translate(300, 500); g.rotate(rot * Math.PI / 180);
  p.poly(rrect(-w / 2, -h / 2, w / 2, h / 2, 28), bg, 14);
  const lh = (h - 40) / lines.length; lines.forEach((s, i) => { let fs = lh * 0.78; g.font = `900 ${fs}px "Arial Black", "DejaVu Sans", Arial, sans-serif`; while (g.measureText(s).width > w * 0.9 && fs > 10) { fs -= 2; g.font = `900 ${fs}px "Arial Black", "DejaVu Sans", Arial, sans-serif`; } txt(p, s, 0, -h / 2 + 20 + lh * (i + 0.5), fs, fg, bg, 0); });
  g.restore();
};
export const fxPoster = (p, o = {}) => {
  const { rot = 0, pop = 1, bg = "#f4d35e" } = o, g = p.g; g.save(); g.translate(300, 500); g.rotate(rot * Math.PI / 180); g.scale(pop, pop);
  p.poly(rrect(-230, -300, 230, 300, 18), bg, 14); p.poly(rrect(-205, -275, 205, 275, 10), null, 7);
  txt(p, "VOTE", 0, -215, 118, "#d42f2f", INK, 14);
  g.save(); g.translate(-150, -145); g.scale(0.5, 0.5); rhinoCard(p, { happy: true, hay: false }); g.restore();
  txt(p, "CACARECO", 0, 170, 72, "#ffffff", INK, 14); txt(p, (PT ? "PARA VEREADOR" : "FOR COUNCIL"), 0, 245, 44, INK, bg, 0);
  g.restore();
};
export const fxBallot = (p, o = {}) => {
  const g = p.g; g.save(); g.translate(300, 500); g.rotate((o.rot || 0) * Math.PI / 180);
  p.poly(rrect(-220, -290, 220, 290, 10), "#f7f4e8", 12);
  txt(p, (PT ? "CÉDULA" : "BALLOT"), 0, -240, 54, INK, "#f7f4e8", 0);
  for (let i = 0; i < 6; i++) p.stroke([[-170, -170 + i * 40], [60 + (i % 3) * 40, -170 + i * 40]], 9, "#b9b5a6");
  g.font = "700 76px 'Comic Sans MS', 'DejaVu Sans', cursive"; g.textAlign = "center"; g.fillStyle = "#1c3f9e"; g.save(); g.rotate(-0.08); g.fillText("Cacareco", 0, 175); g.restore();
  p.stroke([[-190, 215], [185, 200]], 7, "#1c3f9e");
  g.restore();
};
export const fxNulo = (p, t = 1) => {
  const g = p.g, k = t < 1 ? 1 + 0.9 * (1 - t) : 1; g.save(); g.translate(300, 500); g.rotate(-0.2); g.scale(k, k); g.globalAlpha = Math.min(1, t * 6);
  p.poly(rrect(-250, -110, 250, 110, 18), null, 22); g.strokeStyle = "#d42f2f"; g.lineWidth = 16; g.strokeRect(-244, -104, 488, 208);
  txt(p, (PT ? "NULO" : "VOID"), 0, 4, 150, "#d42f2f", "#7a1414", 6); g.restore();
};
export const fxBulb = (p, t = 1) => {
  const e = 1 - (1 - Math.min(1, t)) ** 3, g = p.g; g.save(); g.translate(300, 520); g.scale(0.3 + 0.7 * e, 0.3 + 0.7 * e);
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8; p.stroke([[Math.cos(a) * 150, Math.sin(a) * 150], [Math.cos(a) * 215, Math.sin(a) * 215]], 14, "#f2c14e"); }
  p.ell(0, -10, 100, 110, "#ffe770", 14); p.poly(rrect(-46, 80, 46, 150, 14), "#b9bdc4", 12); p.stroke([[-30, 100], [30, 100]], 6); p.stroke([[-24, 128], [24, 128]], 6);
  p.stroke([[-30, -20], [-10, 20], [10, -20], [30, 20]], 7, "#c98a1a"); g.restore();
};
export const fxCalendar = (p, o = {}) => {
  const { mes = PT ? "OUTUBRO" : "OCTOBER", ano = "1959", pop = 1, flip = 0 } = o, g = p.g; g.save(); g.translate(300, 520); g.scale(pop, pop * (1 - 0.25 * flip));
  p.poly(rrect(-250, -270, 250, 270, 22), "#fbf6e6", 16); p.poly(rrect(-250, -270, 250, -130, 22), "#d42f2f", 16);
  for (const x of [-140, 140]) p.poly(rrect(x - 14, -300, x + 14, -240, 8), "#c0c4cc", 9);
  txt(p, mes, 0, -200, 66, "#ffffff", "#7a1414", 8);
  if (o.big) { g.beginPath(); g.arc(0, 40, 130, 0, 7); g.strokeStyle = "#d42f2f"; g.lineWidth = 22; g.stroke(); txt(p, o.big, 0, 46, 230, INK, "#fbf6e6", 0); txt(p, (PT ? "ELEIÇÃO" : "ELECTION"), 0, 215, 54, "#d42f2f", "#fbf6e6", 0); }
  else txt(p, ano, 0, 40, 150, INK, "#fbf6e6", 0);
  g.restore();
};
export const fxConfetti = (p, k = 0, seed = 1) => {
  const cols = ["#d42f2f", "#f2c14e", "#2f9e6a", "#3d7fd1", "#e46ab0"]; let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 34; i++) { const x = 40 + r() * 520, y0 = r() * 300, y = y0 + k * 650 + Math.sin(k * 9 + i) * 22, w = 22 + r() * 18; p.poly(rrect(x - w / 2, y, x + w / 2, y + w * 0.5, 3), cols[i % 5], 6); }
};
export const fxHeart = (p, t) => { const g = p.g; g.save(); g.translate(300, 600 - t * 220); g.globalAlpha = 1 - t * 0.6; p.poly([[0, 70], [-90, -10], [-70, -70], [0, -30], [70, -70], [90, -10]], "#e8456a", 12); g.restore(); };


// ---------------- Pig War: flags, pig, effects ----------------
export const drawUK = (g, x, y, w, h) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = "#1c2f7a"; g.fillRect(x, y, w, h);
  const diag = (col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke(); };
  diag("#ffffff", h * 0.24); diag("#c8202f", h * 0.09);
  g.fillStyle = "#ffffff"; g.fillRect(x + w / 2 - h * 0.2, y, h * 0.4, h); g.fillRect(x, y + h / 2 - h * 0.2, w, h * 0.4);
  g.fillStyle = "#c8202f"; g.fillRect(x + w / 2 - h * 0.12, y, h * 0.24, h); g.fillRect(x, y + h / 2 - h * 0.12, w, h * 0.24);
  g.restore();
};
export const drawUS = (g, x, y, w, h) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#c8202f"; g.fillRect(x, y + h * i / 13, w, h / 13 + 0.6); }
  const cw = w * 0.42, ch = h * 7 / 13; g.fillStyle = "#1c2f7a"; g.fillRect(x, y, cw, ch);
  g.fillStyle = "#ffffff"; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { g.beginPath(); g.arc(x + cw * (c + 0.5) / 5, y + ch * (r + 0.5) / 4, Math.max(1.2, h * 0.03), 0, 7); g.fill(); }
  g.restore();
};
export const drawDE = (g, x, y, w, h) => { g.save(); ["#141418", "#ffffff", "#c8202f"].forEach((c, i) => { g.fillStyle = c; g.fillRect(x, y + h * i / 3, w, h / 3 + 0.6); }); g.restore(); };
export const drawMap = (g, w, h, o = {}) => {
  g.save(); g.fillStyle = "#4f95bd"; g.fillRect(0, 0, w, h);
  const isl = [[0.28, 0.32, 0.2, 0.16], [0.62, 0.3, 0.12, 0.1], [0.5, 0.64, 0.24, 0.17], [0.2, 0.74, 0.1, 0.08], [0.82, 0.7, 0.1, 0.09]];
  for (const [cx, cy, rx, ry] of isl) { g.fillStyle = "#e9dfae"; g.beginPath(); g.ellipse(cx * w, cy * h, rx * w * 1.12, ry * h * 1.12, 0.3, 0, 7); g.fill(); g.fillStyle = "#79b24e"; g.beginPath(); g.ellipse(cx * w, cy * h, rx * w, ry * h, 0.3, 0, 7); g.fill(); }
  if (o.line !== false) { g.setLineDash([h * 0.04, h * 0.03]); g.strokeStyle = "#c8202f"; g.lineWidth = h * 0.012; g.beginPath(); g.moveTo(w * 0.46, 0); g.lineTo(w * 0.52, h * 0.5); g.lineTo(w * 0.42, h); g.stroke(); g.setLineDash([]); }
  g.restore();
};
/** Pig, facing RIGHT. opts: chew 0..1, blink, ear, tail, bob, leaf, dead, uk (flag patch) */
export const pigCard = (p, o = {}) => {
  const { chew = 0, blink = 0, ear = 0, tail = 0, bob = 0, leaf = false, dead = false, uk = true } = o;
  const SK = "#f4a9b8", DK = "#d9788e", BL = "#fbd3db", g = p.g;
  g.save(); g.translate(-18, 0);
  if (dead) {
    const by = 884;
    p.stroke(curve([56, by - 20], [14, by - 70], [58, by - 100]), 10, DK);
    for (const [x, c] of [[150, DK], [220, DK], [332, SK], [400, SK]]) { p.poly(rrect(x - 22, 730, x + 22, by - 40, 14), c, 10); p.poly(rrect(x - 24, 716, x + 24, 744, 10), "#7a4a4a", 8); }
    const bp = ellPts(280, by, 210, 96, 0, 360, 0, 56); p.gradFill(bp, SK, DK, rad(-100)); p.clip(bp, () => p.ell(280, by - 32, 168, 46, BL, 0)); p.poly(bp, null, 12);
    p.ell(512, by + 8, 84, 74, SK, 12); p.ell(584, by + 24, 36, 30, DK, 10); p.dot(574, by + 20, 5); p.dot(594, by + 20, 5);
    p.poly([[470, by - 62], [520, by - 100], [534, by - 44]], DK, 9);
    p.stroke([[498, by - 14], [530, by + 16]], 8); p.stroke([[530, by - 14], [498, by + 16]], 8);
    p.stroke(curve([556, by + 52], [590, by + 62], [618, by + 48]), 7);
    p.poly(rrect(570, by + 52, 600, by + 100, 14), "#e8456a", 8);
    g.save(); g.translate(512, by - 130); p.ell(0, 0, 70, 20, null, 11); g.strokeStyle = "#f6c945"; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 0, 70, 20, 0, 0, 7); g.stroke(); g.restore();
    g.restore(); return;
  }
  const by = 800 - bob * 18, leg = (x, w, col) => p.poly(rrect(x, by + 50, x + w, 972, 24), col, 10);
  leg(170, 58, DK); leg(400, 56, DK);
  p.stroke(curve([70, by - 30], [6 + tail * 10, by - 80], [56, by - 110]), 10, DK); p.stroke(curve([56, by - 110], [92, by - 130], [70, by - 92]), 9, DK);
  const bp = ellPts(272, by, 206, 128, 0, 360, 0, 60); p.gradFill(bp, SK, DK, rad(-100));
  p.clip(bp, () => { p.ell(272, by + 100, 196, 62, BL, 0); p.stroke(curve([404, by - 110], [430, by - 10], [400, by + 110]), 7, DK); });
  p.poly(bp, null, 12);
  if (uk) { g.save(); g.translate(200, by - 70); g.rotate(-0.08); drawUK(g, 0, 0, 92, 58); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(0, 0, 92, 58); g.restore(); }
  leg(120, 62, SK); leg(356, 62, SK);
  p.ell(498, by - 6, 84, 80, SK, 12);
  p.poly([[452, by - 62], [504, by - 112 + ear], [520, by - 54]], DK, 9);
  p.ell(582, by + 14 + chew * 4, 38, 33, DK, 10); p.dot(572, by + 8 + chew * 4, 5.5); p.dot(594, by + 8 + chew * 4, 5.5);
  p.stroke(curve([520, by + 44], [546, by + 58 + chew * 8], [572, by + 48]), 6);
  if (leaf) { p.poly([[560, by + 46], [600, by + 40 + chew * 8], [616, by + 70], [572, by + 78]], "#79b84a", 7); p.stroke([[568, by + 58], [606, by + 56]], 3, "#4a8a2f"); }
  if (blink > 0.4) p.stroke([[498, by - 24], [520, by - 20]], 7); else { p.dot(510, by - 22, 10); p.dot(514, by - 27, 3.2, "#ffffff"); }
  p.stroke([[488, by - 44], [520, by - 50]], 6, DK);
  g.restore();
};
const star = (p, r1, r2, n, col, lw) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? r2 : r1; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } p.poly(pts, col, lw); };
export const fxBang = (p, t = 1) => {
  const g = p.g, k = t < 1 ? 0.4 + 0.6 * (1 - (1 - t) ** 3) : 1; g.save(); g.translate(300, 500); g.rotate(-0.12); g.scale(k, k);
  star(p, 250, 150, 11, "#ffd23f", 14); star(p, 190, 110, 11, "#ff7a2f", 0);
  txt(p, PT ? "PÁ!" : "BANG!", 0, 6, 150, "#ffffff", "#8a1414", 16); g.restore();
};
export const fxQ = (p, t = 1, col = "#f2c14e") => { const g = p.g, k = 0.3 + 0.7 * (1 - (1 - Math.min(1, t)) ** 3); g.save(); g.translate(300, 500); g.scale(k, k); g.rotate(0.12 * Math.sin(t * 9)); txt(p, "?", 0, 0, 380, col, INK, 22); g.restore(); };
export const fxHandcuffs = (p, t = 1) => {
  const g = p.g, k = 0.3 + 0.7 * (1 - (1 - Math.min(1, t)) ** 3); g.save(); g.translate(300, 500); g.scale(k, k);
  for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.ellipse(s * 150, 0, 90, 100, 0, 0, 7); g.stroke(); g.strokeStyle = "#aab2bd"; g.lineWidth = 30; g.beginPath(); g.ellipse(s * 150, 0, 90, 100, 0, 0, 7); g.stroke(); p.poly(rrect(s * 150 - 30, -150, s * 150 + 30, -90, 10), "#8d95a0", 9); }
  for (let i = -1; i <= 1; i++) { g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.ellipse(i * 44, 0, 26, 16, 0, 0, 7); g.stroke(); g.strokeStyle = "#c4cad3"; g.lineWidth = 14; g.beginPath(); g.ellipse(i * 44, 0, 26, 16, 0, 0, 7); g.stroke(); }
  g.restore();
};
export const fxRifle = (p) => {
  p.poly([[110, 520], [200, 490], [250, 500], [250, 530], [190, 548], [120, 560]], "#7a4a2a", 11);
  p.poly(rrect(240, 494, 500, 512, 8), "#5c626b", 10); p.poly(rrect(250, 506, 470, 520, 6), "#444a52", 0);
  p.stroke([[262, 530], [276, 556], [292, 530]], 6);
};
export const fxMap = (p, o = {}) => {
  const g = p.g, k = o.pop ?? 1; g.save(); g.translate(300, 500); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(k, k);
  p.poly(rrect(-240, -250, 240, 250, 18), "#f1e3b8", 16); g.save(); g.translate(-215, -225); g.beginPath(); g.rect(0, 0, 430, 450); g.clip(); drawMap(g, 430, 450); g.restore();
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(-215, -225, 430, 450);
  if (o.q) { txt(p, "?", -110, -40, 190, "#f2c14e", INK, 16); txt(p, "?", 110, 40, 190, "#f2c14e", INK, 16); }
  g.restore();
};
export const fxFlagSmall = (p, kind = "uk") => { const g = p.g; g.save(); g.translate(300, 500); p.poly(rrect(-190, -125, 190, 125, 6), "#ffffff", 14); (kind === "uk" ? drawUK : drawUS)(g, -190, -125, 380, 250); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(-190, -125, 380, 250); g.restore(); };

// ---------------- Sinodo do Cadaver: props and effects ----------------
export const fxGavel = (p, t = 1) => {
  const g = p.g, k = Math.min(1, t), ang = -55 + 70 * (1 - (1 - k) ** 3); g.save(); g.translate(300, 620); g.rotate(ang * Math.PI / 180);
  p.poly(rrect(-18, -20, 18, 260, 10), "#8a5a34", 12); p.poly(rrect(-110, -110, 110, -20, 18), "#a86a3a", 14); p.stroke([[-110, -92], [110, -92]], 6, "#6a4224"); g.restore();
  if (t >= 1) { g.save(); g.translate(300, 790); for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; p.stroke([[Math.cos(a) * 120, Math.sin(a) * 70], [Math.cos(a) * 190, Math.sin(a) * 120]], 12, "#ffd23f"); } g.restore(); }
};
export const fxSnip = (p, t = 1) => {
  const g = p.g, open = Math.abs(Math.sin(t * Math.PI * 3)) * 26 + 2; g.save(); g.translate(300, 500);
  for (const s of [-1, 1]) { g.save(); g.rotate(s * open * Math.PI / 180); p.poly([[-14, 0], [14, 0], [8, -220], [-8, -220]], "#cfd5dc", 12); p.poly(rrect(-34, 0, 34, 40, 18), "#c0302c", 12); g.restore(); }
  g.restore();
  if (t > 0.55) for (let i = -1; i <= 1; i++) { const k = (t - 0.55) / 0.45; g.save(); g.translate(300 + i * 90 * k + i * 20, 360 - 240 * k + 380 * k * k); g.rotate(i * 0.9 + k * 3); p.poly(rrect(-12, -30, 12, 30, 12), "#d6e0c8", 8); g.restore(); }
};
export const fxWater = (p, t = 1) => {
  const g = p.g, k = Math.min(1, t); g.save(); g.translate(300, 620);
  for (let r = 0; r < 2; r++) { const kk = Math.max(0, k - r * 0.18); g.strokeStyle = "#ffffffcc"; g.lineWidth = 16 * (1 - kk); g.beginPath(); g.ellipse(0, 40, 80 + 260 * kk, 26 + 80 * kk, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28, v = 380 * (1 - (1 - k) ** 2), x = Math.cos(a) * v * 0.7, y = Math.sin(a) * v + 520 * k * k - 130; p.dot(x, y, 22 * (1 - k * 0.5), "#e8f7ff"); }
  g.restore();
};
export const fxTorch = (p, t = 0) => {
  const g = p.g; p.poly(rrect(-12 + 300, 560, 12 + 300, 880, 8), "#7a4a2a", 12);
  const f = 1 + 0.12 * Math.sin(t * 6.3); g.save(); g.translate(300, 540); g.scale(f, f * (1 + 0.1 * Math.sin(t * 9)));
  p.poly([[-70, 10], [-60, -90], [-20, -150], [0, -250], [30, -150], [66, -80], [74, 10], [0, 50]], "#ff8a1f", 12); p.poly([[-34, 10], [-28, -60], [0, -120], [30, -60], [36, 10], [0, 36]], "#ffd23f", 0); g.restore();
};
export const fxStamp = (p, t = 1, text = "ANULADO") => {
  const g = p.g, k = Math.min(1, t), sc = 1 + 1.6 * (1 - k) ** 2; g.save(); g.translate(300, 500); g.rotate(-0.16); g.scale(sc, sc); g.globalAlpha = 0.25 + 0.75 * k;
  g.strokeStyle = "#c01e2a"; g.lineWidth = 26; g.strokeRect(-250, -100, 500, 200); txt(p, text, 0, 4, 140, "#c01e2a", "#f6ecd2", 0); g.restore();
};
export const fxBubble = (p, text = "...", t = 1) => { const g = p.g, k = 0.3 + 0.7 * (1 - (1 - Math.min(1, t)) ** 3); g.save(); g.translate(300, 500); g.scale(k, k); p.poly(rrect(-210, -110, 210, 110, 70), "#ffffff", 14); p.poly([[-40, 100], [-70, 180], [20, 108]], "#ffffff", 14); txt(p, text, 0, -4, 130, INK, "#ffffff", 0); g.restore(); };

// ---------------- Ratos e gatos (cartoes de bicho) ----------------
const poly2 = (p, pts, fill, lw = 9) => p.poly(pts, fill, lw);
export const drawRat = (p, o = {}) => {
  const g = p.g, ex = o.expr || "sad", bob = (o.bob || 0) * 400, tl = o.tilt || 0, ht = o.headTilt || 0, B = o.blink;
  const fur = o.fur || "#9a8f86", lite = "#d9cfc4", pink = "#e58f9a";
  g.save(); g.translate(300, 975); g.rotate(tl * Math.PI / 180); g.translate(-300, -975);
  p.stroke([[360, 900], [470, 930], [540, 870], [520, 790]], 16, pink);
  poly2(p, ellPts(255, 960, 46, 22), lite); poly2(p, ellPts(345, 960, 46, 22), lite);
  const by = -bob; poly2(p, ellPts(300, 770 + by, 135, 185), fur); poly2(p, ellPts(300, 805 + by, 88, 130), lite, 0);
  const arm = (side, pose) => {
    const sx = 300 + side * 120, sy = 690 + by; let pts;
    if (pose === "up") pts = [[sx, sy], [sx + side * 55, sy - 70], [sx + side * 62, sy - 160]];
    else if (pose === "hold") pts = [[sx, sy], [sx + side * 40, sy + 60], [sx + side * 10, sy + 20 - 70]];
    else if (pose === "point") pts = [[sx, sy], [sx + side * 70, sy - 10], [sx + side * 130, sy - 40]];
    else pts = [[sx, sy], [sx + side * 40, sy + 80], [sx + side * 36, sy + 150]];
    p.stroke(pts, 26, fur); p.stroke(pts, 16, fur); const e = pts[pts.length - 1]; p.dot(e[0], e[1], 20, lite);
    if (pose === "hold" || o.barley === side) { g.save(); g.translate(e[0], e[1]); p.stroke([[0, 40], [0, -150]], 7, "#d9a845"); for (let i = 0; i < 4; i++) { poly2(p, ellPts(-14, -40 - i * 30, 10, 22), "#f1c85a", 4); poly2(p, ellPts(14, -52 - i * 30, 10, 22), "#f1c85a", 4); } g.restore(); }
  };
  arm(-1, o.L || "hang"); arm(1, o.R || "hang");
  g.save(); g.translate(300, 540 + by); g.rotate(ht * Math.PI / 180); g.translate(-300, -(540 + by));
  for (const sd of [-1, 1]) { poly2(p, ellPts(300 + sd * 100, 430 + by, 66, 70), fur); poly2(p, ellPts(300 + sd * 100, 436 + by, 38, 44), pink, 0); }
  poly2(p, ellPts(300, 540 + by, 125, 108), fur); poly2(p, ellPts(300, 590 + by, 70, 52), lite, 6);
  p.dot(300, 575 + by, 19, pink);
  for (const sd of [-1, 1]) { const ex_ = 300 + sd * 44, ey = 510 + by; if (B || ex === "dead") { p.stroke([[ex_ - 14, ey], [ex_ + 14, ey]], 7); } else { p.dot(ex_, ey, 19, "#ffffff"); p.dot(ex_ + sd * -2, ey + 2, 11, "#16101a"); p.dot(ex_ - 4, ey - 4, 4, "#fff"); }
    const sad = ex === "sad" || ex === "shock"; p.stroke([[ex_ - 22, ey - 30 + (sad ? 14 * sd : -8 * sd)], [ex_ + 22, ey - 30 + (sad ? -14 * sd : 8 * sd)]], 6); }
  for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) p.stroke([[300 + sd * 40, 600 + by + k * 8], [300 + sd * 120, 590 + by + k * 22]], 3.5, "#3a3038");
  if (ex === "grin" || o.chew) { poly2(p, [[272, 612 + by], [328, 612 + by], [328, 664 + by + (o.chew ? 8 : 0)], [272, 664 + by + (o.chew ? 8 : 0)]], "#ffffff", 5); p.stroke([[300, 612 + by], [300, 664 + by]], 3); }
  else if (ex === "shock") { poly2(p, ellPts(300, 625 + by, 16, 20), "#4a1f2a", 5); }
  else p.stroke([[280, 618 + by], [300, 626 + by], [320, 618 + by]], 5);
  if (o.ruff) { for (let i = -3; i <= 3; i++) poly2(p, ellPts(300 + i * 28, 655 + by, 24, 20), "#f4efe0", 5); }
  g.restore(); g.restore();
};
export const drawCat = (p, o = {}) => {
  const g = p.g, ex = o.expr || "stern", bob = (o.bob || 0) * 400, ht = o.headTilt || 0, fur = o.fur || "#e08a3c", lite = "#f6e2c8", dk = "#b8651f", by = -bob, B = o.blink;
  p.stroke([[380, 900], [500, 880], [520, 760 - 60 * Math.sin((o.tw || 0))], [470, 650]], 34, fur); p.stroke([[380, 900], [500, 880], [520, 760 - 60 * Math.sin((o.tw || 0))], [470, 650]], 22, fur);
  poly2(p, ellPts(255, 960, 50, 24), lite); poly2(p, ellPts(345, 960, 50, 24), lite);
  poly2(p, ellPts(300, 780 + by, 140, 190), fur); poly2(p, ellPts(300, 820 + by, 88, 130), lite, 0);
  for (const k of [-1, 0, 1]) p.stroke([[190, 760 + by + k * 60], [235, 770 + by + k * 60]], 12, dk);
  for (const sd of [-1, 1]) p.stroke([[300 + sd * 125, 700 + by], [300 + sd * 150, 800 + by], [300 + sd * 140, 880 + by]], 30, fur);
  g.save(); g.translate(300, 540 + by); g.rotate(ht * Math.PI / 180); g.translate(-300, -(540 + by));
  for (const sd of [-1, 1]) poly2(p, [[300 + sd * 50, 470 + by], [300 + sd * 140, 330 + by], [300 + sd * 135, 480 + by]], fur), poly2(p, [[300 + sd * 70, 465 + by], [300 + sd * 124, 380 + by], [300 + sd * 124, 470 + by]], "#e58f9a", 0);
  poly2(p, ellPts(300, 545 + by, 135, 112), fur); poly2(p, ellPts(300, 590 + by, 70, 52), lite, 5);
  p.dot(300, 565 + by, 15, "#e58f9a");
  for (const sd of [-1, 1]) { const ex_ = 300 + sd * 52, ey = 520 + by; if (B) p.stroke([[ex_ - 16, ey], [ex_ + 16, ey]], 7); else { poly2(p, ellPts(ex_, ey, 24, 26), "#f4e04a", 6); p.stroke([[ex_, ey - 20], [ex_, ey + 20]], 9); } p.stroke([[ex_ - 26, ey - 36 + (ex === "stern" ? 14 * sd : 0)], [ex_ + 26, ey - 36 - (ex === "stern" ? 14 * sd : 0)]], 7); }
  for (const sd of [-1, 1]) for (const k of [-1, 1]) p.stroke([[300 + sd * 50, 585 + by + k * 6], [300 + sd * 150, 580 + by + k * 22]], 3.5, "#3a3038");
  p.stroke([[270, 610 + by], [285, 622 + by], [300, 610 + by], [315, 622 + by], [330, 610 + by]], 5);
  g.restore();
};
