// "O Papa Que Julgou um Cadáver" (Sínodo do Cadáver, 897) — timed to voice.mp3 (35.97 s, 30 fps, 1079 frames)
import { M, idle, blinkAt, q, camFromKeys, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1079, DECK = 0.05;
const PT = typeof location !== 'undefined' && (location.hash || '').includes('pt');
const HX = 0, TX = 300, PX = 600, CX = 900, RX = 1200;
const SEATY = 0.47, DAIS = 0.53;
export const SHOTS = [
  { id: 'hookA', a: 0, b: 59, light: 'hall' }, { id: 'hookB', a: 60, b: 98, light: 'hall' }, { id: 'real', a: 99, b: 140, light: 'hall' },
  { id: 'year', a: 141, b: 214, light: 'day' }, { id: 'tomb', a: 215, b: 287, light: 'crypt' }, { id: 'dress', a: 288, b: 335, light: 'crypt' },
  { id: 'throne', a: 336, b: 383, light: 'hall' }, { id: 'trial', a: 384, b: 452, light: 'hall' }, { id: 'mute', a: 453, b: 495, light: 'hall' },
  { id: 'deacon', a: 496, b: 554, light: 'hall' }, { id: 'trem', a: 555, b: 588, light: 'hall' }, { id: 'verdict', a: 589, b: 620, light: 'hall' },
  { id: 'snip', a: 621, b: 668, light: 'hall' }, { id: 'river', a: 669, b: 729, light: 'sunny' }, { id: 'crowd', a: 730, b: 800, light: 'dusk' },
  { id: 'arrest', a: 801, b: 845, light: 'dusk' }, { id: 'cell', a: 846, b: 895, light: 'cell' }, { id: 'annul', a: 896, b: 968, light: 'hallGold' },
  { id: 'judge', a: 969, b: 1024, light: 'cell' }, { id: 'empty', a: 1025, b: 1078, light: 'hallDim' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const smooth = M.smooth;

// ---------- lights ----------
const BASE = { waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
const IN = { ...BASE, az: 160, el: 50, sky: '#f2e6cf', ground: '#8a7a60', hemi: 1.3, sun: '#fff1dc', sunI: 1.3, fog: '#e8dcc0', fogNear: 50, fogFar: 420, skyTop: '#e8dcc0', skyHor: '#e8dcc0', sat: 1.08, vig: 0.28, shadowExt: 24 };
export const LIGHTS = {
  hall: IN,
  hallGold: { ...IN, el: 28, sun: '#ffb46c', sunI: 2.0, sky: '#f0d4a8', fog: '#f0c890', skyTop: '#f0c890', skyHor: '#f0c890', gain: '#fff0dc', sat: 1.12, vig: 0.32 },
  hallDim: { ...IN, hemi: 0.95, sky: '#9aa8c8', ground: '#4a4a60', sun: '#bcc8e8', sunI: 0.8, fog: '#2c3050', fogNear: 14, fogFar: 70, skyTop: '#2c3050', skyHor: '#2c3050', gain: '#e8eeff', sat: 0.85, vig: 0.4 },
  day: { ...BASE, az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 90, fogFar: 900, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 26 },
  sunny: { ...BASE, az: 200, el: 38, sky: '#bcd8f5', ground: '#8a8c62', hemi: 1.2, sun: '#fff0d0', sunI: 2.6, fog: '#d6e6f2', fogNear: 120, fogFar: 1000, skyTop: '#2f86e0', skyHor: '#d2e6f6', sat: 1.18, vig: 0.18, shadowExt: 26 },
  dusk: { ...BASE, az: 30, el: 12, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ff9a5c', sunI: 2.6, fog: '#e8a070', fogNear: 40, fogFar: 320, skyTop: '#4a4a90', skyHor: '#ff9a5c', sat: 1.15, gain: '#fff0e0', vig: 0.3, shadowExt: 26 },
  crypt: { ...BASE, az: 150, el: 60, sky: '#4a4660', ground: '#2a2630', hemi: 0.9, sun: '#ffc890', sunI: 0.8, fog: '#1c1824', fogNear: 12, fogFar: 60, skyTop: '#1c1824', skyHor: '#1c1824', gain: '#ffe2c0', sat: 0.95, vig: 0.4, shadowExt: 16 },
  cell: { ...BASE, az: 150, el: 60, sky: '#7a86a0', ground: '#3c3c48', hemi: 1.3, sun: '#b8c8e8', sunI: 0.9, fog: '#20242e', fogNear: 12, fogFar: 50, skyTop: '#20242e', skyHor: '#20242e', sat: 0.8, vig: 0.42, shadowExt: 16 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P = (x, y, z, o = 0) => [o + x, y, z];
const CAMS = {
  hookA: [{ f: 0, pos: P(0.3, 1.8, -3.9), look: P(0, 1.5, -7.3), fov: 36 }, { f: 59, pos: P(0.6, 2.0, -1.6), look: P(0, 1.6, -7.3), fov: 40 }],
  hookB: [{ f: 60, pos: P(0.6, 2.0, -1.6), look: P(0, 1.6, -7.0), fov: 40 }, { f: 98, pos: P(0, 2.9, 7.6), look: P(0, 1.6, -5.5), fov: 48, ease: 'smooth' }],
  real: [{ f: 99, pos: P(0.3, 1.8, 1.8), look: P(0, 1.5, -3.2), fov: 36 }, { f: 140, pos: P(0.1, 1.75, 1.3), look: P(0, 1.5, -3.2), fov: 34 }],
  year: [{ f: 141, pos: P(0, 2.8, 10, PX), look: P(0, 3.3, -6, PX), fov: 46 }, { f: 214, pos: P(0, 2.9, 8.4, PX), look: P(0, 3.3, -6, PX), fov: 44 }],
  tomb: [{ f: 215, pos: P(0, 2.0, 7.6, RX), look: P(0, 1.3, 0, RX), fov: 58 }, { f: 287, pos: P(0, 1.9, 6.6, RX), look: P(0, 1.5, 0, RX), fov: 56 }],
  dress: [{ f: 288, pos: P(0, 1.8, 7.2, RX), look: P(0, 1.2, 1.6, RX), fov: 50 }, { f: 335, pos: P(0, 1.7, 6.2, RX), look: P(0, 1.3, 1.6, RX), fov: 46 }],
  throne: [{ f: 336, pos: P(0, 2.1, 3.2), look: P(0, 1.4, -6.5), fov: 44 }, { f: 383, pos: P(0.2, 1.9, 0.4), look: P(0, 1.45, -7.0), fov: 40 }],
  trial: [{ f: 384, pos: P(0, 3.0, 9.4), look: P(0, 1.6, -4.2), fov: 46 }, { f: 452, pos: P(0, 2.3, 6.6), look: P(0, 1.6, -4.4), fov: 44 }],
  mute: [{ f: 453, pos: P(0, 1.9, -3.4), look: P(0, 1.55, -7.5), fov: 34 }, { f: 495, pos: P(0.1, 1.85, -4.6), look: P(0, 1.55, -7.5), fov: 30 }],
  deacon: [{ f: 496, pos: P(0, 1.9, 1.0), look: P(0, 1.45, -6.2), fov: 40 }, { f: 554, pos: P(-0.3, 1.8, -0.6), look: P(-0.8, 1.45, -5.0), fov: 36 }],
  trem: [{ f: 555, pos: P(-0.9, 1.7, -2.0), look: P(-1.1, 1.5, -4.8), fov: 30 }, { f: 588, pos: P(-1.0, 1.65, -2.8), look: P(-1.1, 1.5, -4.8), fov: 24 }],
  verdict: [{ f: 589, pos: P(0, 2.4, 8.2), look: P(0, 2.0, -3.5), fov: 44 }, { f: 620, pos: P(0, 2.2, 7.0), look: P(0, 2.0, -3.5), fov: 42 }],
  snip: [{ f: 621, pos: P(0.9, 1.9, -3.4), look: P(0.2, 1.7, -7.4), fov: 32 }, { f: 668, pos: P(0.7, 1.85, -4.3), look: P(0.2, 1.7, -7.4), fov: 28 }],
  river: [{ f: 669, pos: P(1.4, 4.6, 9.2, TX), look: P(-0.4, 3.3, 0, TX), fov: 54 }, { f: 729, pos: P(1.8, 4.2, 8.8, TX), look: P(0.4, 2.0, 0, TX), fov: 54 }],
  crowd: [{ f: 730, pos: P(0, 1.9, 9.2, PX), look: P(0, 2.1, -1, PX), fov: 52 }, { f: 800, pos: P(0, 2.0, 6.6, PX), look: P(0, 2.1, -1, PX), fov: 50 }],
  arrest: [{ f: 801, pos: P(0, 1.9, 6.6, PX), look: P(0, 1.45, 0, PX), fov: 42 }, { f: 845, pos: P(0.3, 1.85, 5.6, PX), look: P(0.5, 1.45, 0, PX), fov: 38 }],
  cell: [{ f: 846, pos: P(0.2, 1.7, 3.9, CX), look: P(-0.2, 1.1, -3, CX), fov: 42 }, { f: 895, pos: P(-0.5, 1.3, 3.4, CX), look: P(-0.7, 0.8, -3.2, CX), fov: 38 }],
  annul: [{ f: 896, pos: P(0, 2.4, 7.8), look: P(0, 1.9, -4), fov: 46 }, { f: 968, pos: P(0, 2.3, 5.2), look: P(0, 1.9, -3.6), fov: 42 }],
  judge: [{ f: 969, pos: P(-0.4, 1.3, 3.4, CX), look: P(-0.4, 0.8, -3.4, CX), fov: 36 }, { f: 1024, pos: P(0.2, 2.0, 5.0, CX), look: P(-0.3, 0.8, -3.4, CX), fov: 40 }],
  empty: [{ f: 1025, pos: P(-0.4, 2.0, 4.6), look: P(-1.0, 1.0, -3), fov: 48 }, { f: 1078, pos: P(-0.2, 2.8, 9.4), look: P(-0.8, 1.3, -3), fov: 50 }],
};
const KICKS = [{ f: 390, a: 0.05 }, { f: 590, a: 0.07 }, { f: 650, a: 0.03 }, { f: 706, a: 0.04 }, { f: 941, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  const c = camFromKeys(K, f, { creep: 0.0006, kicks: KICKS.filter((k) => k.f >= S.a && k.f <= S.b) });
  c.flash = f >= 589 && f < 593 ? (1 - (f - 589) / 4) * 0.8 : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DOF = {
  hookA: [P(0, 1.6, -7.4), 9], hookB: [P(0, 1.5, -3), 4], real: [P(0, 1.6, -3.2), 8], year: [P(0, 3, 2, PX), 3], tomb: [P(0, 1.4, 1, RX), 4], dress: [P(0, 1.3, 1.8, RX), 5],
  throne: [P(0, 1.4, -5), 4], trial: [P(0, 1.6, -3.2), 2], mute: [P(0, 1.6, -7.5), 9], deacon: [P(-1, 1.5, -4.6), 6], trem: [P(-1.1, 1.6, -4.8), 10], verdict: [P(0, 1.7, -2), 2],
  snip: [P(0.2, 1.7, -7.4), 10], river: [P(-0.6, 3.5, 0, TX), 3], crowd: [P(0, 1.6, 1.8, PX), 3], arrest: [P(0, 1.5, 0.6, PX), 6], cell: [P(-0.4, 0.9, -3.2, CX), 6],
  annul: [P(0, 1.8, -2, 0), 3], judge: [P(-0.4, 0.9, -3.5, CX), 7], empty: [P(0, 1.0, -2.2), 4],
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = DOF[S.id] || [C.look, 0]; return { focus: dist(C.pos, d[0]), cinf: d[1], near: 1 }; };

// ---------- world state ----------
export const worldAt = (f) => ({ lid: M.smooth(ramp(f, 234, 262)) });

// ---------- actors ----------
const actor = (T, f, who, o, pos, seed, ex = {}) => {
  const id = idle(f, seed), oo = { seed: 3 + (seed % 5), bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), blink: blinkAt(f, seed), ...o };
  return { key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], ...ex };
};
const FXC = (key, draw, pos, s = 1, ex = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...ex });
const popAt = (f, a, d = 9) => q(Math.max(0.01, M.back(ramp(f, a, a + d))), 2);
const walk = (f, k = 0.05, ph = 0) => q(((f * k + ph) % 1), 2);
const jump = (f, s) => q(Math.abs(Math.sin((f + s * 7) * 0.33)) * 0.13, 2);
const yAt = (yc, py, s) => yc - (975 - py) * 0.00225 * s;
const eo = M.easeOut;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], A = (...a) => out.push(actor(T, f, ...a));
  const tint = S.light === 'hallGold' ? '#ffe6c8' : '#ffffff';
  const settle = f >= 351 ? Math.exp(-(f - 351) * 0.12) * Math.cos((f - 351) * 0.7) : 0;
  const corpse = (o = {}, ex = {}) => A('formo', { L: 'hang', R: 'hang', expr: 'dead', facing: 0, headTilt: q(6 + 4 * Math.sin(f * 0.05) + 9 * settle, 1), mitreTilt: 9, blink: 0, ...o }, [HX, SEATY, -7.5], 7, { s: 1.0, ...ex });
  const bishops = (rows, o = {}) => rows.forEach(([w, x, z, e, extra], i) => A(w, { L: 'hang', R: 'hang', expr: e, facing: x < 0 ? 1 : -1, ...extra }, [x, 0.02 + DECK, z], 200 + i, { s: 0.92, ...o }));
  const SB = [['bispoA', -2.0, -4.6], ['bispoB', -2.0, -3.0], ['bispoC', -2.0, -1.4], ['bispoC', 2.0, -4.6], ['bispoA', 2.0, -3.0], ['bispoB', 2.0, -1.4]];
  const sideB = (e, fn) => SB.forEach(([w, x, z], i) => A(w, { L: 'hang', R: 'hang', expr: e, facing: x < 0 ? 1 : -1, ...(fn ? fn(i) : {}) }, [x, DECK, z], 210 + i, { s: 0.9 }));
  switch (S.id) {
    case 'hookA': corpse(); A('bispoA', { L: 'hang', R: 'hang', expr: 'shock', facing: 1 }, [-2.3, DAIS, -7.0], 31, { s: 0.95 }); A('bispoB', { L: 'hang', R: 'hang', expr: 'shock', facing: -1 }, [2.3, DAIS, -7.0], 32, { s: 0.95 }); break;
    case 'hookB': corpse();
      A('papa', { L: 'hang', R: 'point', expr: 'stern', facing: 0 }, [1.2, DECK, -3.4], 33, { s: 1.0 }); sideB('shock'); break;
    case 'real': { corpse({}, { s: 1.0 });
      A('papa', { L: 'hang', R: f > 116 ? 'thumb' : 'hip', expr: f > 112 ? 'grin' : 'stern', facing: 0 }, [0, DECK, -3.2], 34, { s: 1.0 }); break; }
    case 'year': {
      const pop = popAt(f, 141, 12);
      out.push(FXC('cal' + pop, (p) => T.fxCalendar(p, { mes: PT ? 'ANO' : 'YEAR', ano: '897', pop }), [PX, yAt(3.2, 520, 1.3), 2.5], 1.3));
      [['citD', -4.4, 1.5], ['civB', -2.9, 3.4], ['workA', 3.0, 3.2], ['citF', 4.6, 1.4], ['citE', -6.2, 3.0]].forEach(([w, x, z], i) => A(w, { L: 'hang', R: 'hang', expr: 'neutral', facing: x < 0 ? 1 : -1 }, [PX + x, DECK, z], 40 + i, { s: 0.9 }));
      A('legion', { L: 'hang', R: 'spear', expr: 'stern', facing: 0 }, [PX - 5.2, DECK, -11.4], 49, { s: 1.1 }); A('legion', { L: 'hang', R: 'spear', expr: 'stern', facing: 0 }, [PX + 5.2, DECK, -11.4], 50, { s: 1.1 });
      break;
    }
    case 'tomb': {
      const rise = eo(ramp(f, 262, 285)), wob = q(2.5 * Math.sin(f * 0.5) * (1 - rise), 1);
      A('papa', { L: 'hang', R: 'point', expr: f > 262 ? 'grin' : 'stern', facing: 1 }, [RX - 1.4, DECK, 1.6], 51, { s: 1.0 });
      A('workA', { L: f > 240 ? 'lift' : 'hang', R: f > 240 ? 'lift' : 'hang', expr: f > 262 ? 'shock' : 'nervous', facing: -1 }, [RX + 1.3, DECK, 1.0], 52, { s: 0.9 });
      A('workB', { L: 'hip', R: f > 240 ? 'lift' : 'hang', expr: f > 262 ? 'shock' : 'nervous', facing: -1 }, [RX + 2.2, DECK, 1.7], 53, { s: 0.9 });
      if (f >= 258) A('formoSh', { L: 'hang', R: 'hang', expr: 'dead', facing: 0, tilt: wob, blink: 0 }, [RX, lerp(-0.75, 1.0, rise), -0.1], 54, { s: 1.0, blob: false });
      if (f >= 236 && f < 262) { const k = q((f - 236) / 26, 2); out.push(FXC('dust' + k, (p) => T.fxDust(p, k), [RX + 1.4 + k * 1.2, yAt(1.4, 500, 1.2), 0.9], 1.2, { order: 6 })); }
      break;
    }
    case 'dress': {
      const who = f < 306 ? 'formoSh' : f < 323 ? 'formoR' : 'formo';
      const wig = q(3 * Math.sin(f * 0.9) * (f < 335 ? 1 : 0), 1);
      A(who, { L: 'hang', R: 'hang', expr: 'dead', facing: 0, tilt: 0, headTilt: wig, mitreTilt: 6, blink: 0 }, [RX, DECK, 1.9], 61, { s: 1.0 });
      A('diac', { L: 'reach', R: 'hang', lift: q(0.4 + 0.4 * Math.sin(f * 0.6), 1), expr: 'nervous', facing: 1 }, [RX - 1.05, DECK, 1.9], 62, { s: 0.85 });
      A('diac2', { L: 'hang', R: 'reach', lift: q(0.4 + 0.4 * Math.sin(f * 0.6 + 2), 1), expr: 'nervous', facing: -1 }, [RX + 1.05, DECK, 1.9], 63, { s: 0.85 });
      for (const a of [306, 323]) if (f >= a && f < a + 12) { const k = q((f - a) / 12, 2); out.push(FXC('pf' + a + k, (p) => T.fxDust(p, k, '#f4efe0'), [RX, yAt(0.7, 500, 0.5), 2.4], 0.5, { order: 6 })); }
      break;
    }
    case 'throne': {
      const t = M.smooth(ramp(f, 336, 350)), land = f >= 351;
      const cx_ = lerp(-3.4, 0, t), cz = lerp(-2.4, -7.5, t), cy = land ? SEATY : lerp(0.35, SEATY + 0.35, t) + 0.5 * Math.sin(Math.PI * t) * 0 + (f < 351 ? 0 : 0);
      const drop = land ? 0 : 0;
      A('formo', { L: 'hang', R: 'hang', expr: 'dead', facing: 0, headTilt: q(8 * Math.sin(f * 0.4) * (land ? 0 : 1) + 10 * settle, 1), mitreTilt: 9, blink: 0 }, [cx_, f < 351 ? lerp(0.4, SEATY + 0.5, t) + 0.3 * Math.sin(Math.PI * t) : lerp(SEATY + 0.5, SEATY, eo(ramp(f, 351, 356))), cz], 7, { s: 1.0, blob: f < 351 });
      const away = M.smooth(ramp(f, 352, 368));
      const dx = lerp(0.95, 2.3, away);
      A('diac', { L: 'lift', R: 'hang', expr: 'nervous', facing: 1, step: f < 351 ? walk(f, 0.08) : 0 }, [cx_ - dx, Math.max(DECK, (f < 351 ? lerp(0.1, DAIS, t) : DAIS)), cz + 0.5], 71, { s: 0.9 });
      A('diac2', { L: 'hang', R: 'lift', expr: 'nervous', facing: -1, step: f < 351 ? walk(f, 0.08, 0.4) : 0 }, [cx_ + dx, Math.max(DECK, (f < 351 ? lerp(0.1, DAIS, t) : DAIS)), cz + 0.5], 72, { s: 0.9 });
      if (f >= 351 && f < 363) { const k = q((f - 351) / 12, 2); out.push(FXC('sd' + k, (p) => T.fxDust(p, k), [HX, yAt(1.2, 500, 1.6), -6.3], 1.6, { order: 6 })); }
      break;
    }
    case 'trial': {
      corpse();
      const gt = f < 386 ? 0 : q(Math.min(1, (f - 386) / 5), 2);
      A('papa', { L: 'wave', wv: f * 0.3, R: 'up', expr: 'stern', facing: 0 }, [0.3, DECK, -3.3], 81, { s: 1.0 });
      sideB('stern', (i) => ({ bob: q(0.02 * Math.sin(f * 0.2 + i), 2) }));
      if (f >= 386 && f < 410) out.push(FXC('gv' + gt, (p) => T.fxGavel(p, gt), [-2.4, yAt(1.4, 500, 1.0), -2.4], 1.0, { order: 7 }));
      break;
    }
    case 'mute': {
      corpse();
      A('bispoA', { L: 'hang', R: 'cheek', expr: 'nervous', facing: 1, look: 0.5 }, [-1.9, DAIS, -6.4], 91, { s: 0.95 }); A('bispoB', { L: 'cheek', R: 'hang', expr: 'nervous', facing: -1, look: -0.5 }, [1.9, DAIS, -6.4], 92, { s: 0.95 });
      if (f >= 462) { const k = popAt(f, 462, 10); out.push(FXC('bub' + k, (p) => T.fxBubble(p, '...', k), [1.3, yAt(2.9, 500, 0.9), -6.4], 0.9 * k, { order: 6 })); }
      break;
    }
    case 'deacon': {
      corpse();
      const wx = lerp(-3.8, -1.2, M.smooth(ramp(f, 497, 522))), walking = f < 524;
      A('diac', { L: 'hang', R: f > 512 ? 'up' : 'hang', expr: f > 512 ? 'nervous' : 'neutral', facing: 1, step: walking ? walk(f, 0.07) : 0, headTilt: q(f > 512 ? 3 * Math.sin(f * 1.3) : 0, 1) }, [wx, DECK + 0.0, -4.7], 101, { s: 1.0 });
      A('papa', { L: 'hip', R: 'hip', expr: 'stern', facing: -1 }, [1.9, DECK, -3.8], 102, { s: 1.0 });
      break;
    }
    case 'trem': {
      corpse();
      A('diac', { L: 'cross', R: 'cross', expr: 'nervous', facing: 1, tilt: q(2.6 * Math.sin(f * 1.7), 1), headTilt: q(3 * Math.sin(f * 2.1), 1), bob: q(0.01 * Math.sin(f * 1.9), 3) }, [-1.1, DECK, -4.8], 111, { s: 1.0 });
      A('papa', { L: 'hang', R: 'hang', expr: 'stern', facing: -1 }, [1.5, DECK, -4.4], 112, { s: 1.0 });
      break;
    }
    case 'verdict': {
      corpse();
      const pop = popAt(f, 589, 9), gt = q(Math.min(1, (f - 589) / 3), 2);
      A('papa', { L: 'up', R: 'up', expr: 'grin', facing: 0, bob: jump(f, 1) }, [0, DECK, -3.0], 121, { s: 1.0 });
      sideB('grin', (i) => ({ L: 'up', R: 'up', bob: jump(f, i + 2) }));
      out.push(FXC('cul' + pop, (p) => T.fxLabel(p, [PT ? 'CULPADO!' : 'GUILTY!'], { w: 600, h: 230, rot: -4, bg: '#d42f2f', fg: '#ffffff' }), [0, yAt(4.5, 500, 1.4), -1.0], 1.4 * pop, { order: 8 }));
      if (f < 604) out.push(FXC('gv2' + gt, (p) => T.fxGavel(p, gt), [-2.6, yAt(1.4, 500, 1.1), -1.6], 1.1, { order: 7 }));
      break;
    }
    case 'snip': {
      const up = f >= 626, t = q(ramp(f, 638, 668), 2);
      corpse({ R: up ? 'lift' : 'hang' });
      if (f >= 636) out.push(FXC('snp' + t, (p) => T.fxSnip(p, t), [0.5, yAt(2.1, 500, 0.5), -6.9], 0.5, { order: 7 }));
      break;
    }
    case 'river': {
      const sw = ramp(f, 669, 694), swing = Math.sin((f - 669) * 0.55) * (8 + 20 * sw), rel = f >= 694;
      const t = ramp(f, 694, 707), sink = ramp(f, 707, 729);
      const cxp = rel ? lerp(TX - 1.85, TX + 1.8, t) : TX - 1.85 + 0.3 * Math.sin((f - 669) * 0.55) * (0.6 + sw);
      const cyp = rel ? (f < 707 ? lerp(3.5, 0.3, t * t) + 1.3 * 4 * t * (1 - t) : lerp(0.3, -1.9, sink)) : 3.35 + 0.1 * Math.sin((f - 669) * 1.1);
      const roll = (rel ? lerp(0, -105, Math.min(1, t * 1.2)) : swing) * Math.PI / 180;
      A('legion', { L: 'reach', R: 'hang', lift: 0.2, expr: 'stern', facing: 0, R2: 0 }, [TX - 2.9, 3.05, 0.5], 131, { s: 1.0 });
      A('legion', { L: 'hang', R: 'reach', lift: 0.2, expr: 'stern', facing: 0 }, [TX - 0.8, 3.05, 0.5], 132, { s: 1.0 });
      A('formo', { L: 'hang', R: 'hang', expr: 'dead', facing: 0, mitreTilt: 14, blink: 0 }, [cxp, cyp, 0.2], 7, { s: 1.0, roll, blob: false });
      if (f >= 706) { const k = q(ramp(f, 706, 732), 2); out.push(FXC('spl' + k, (p) => T.fxWater(p, k), [TX + 1.8, 0.55, 0.6], 1.2, { order: 8, blob: false })); }
      break;
    }
    case 'crowd': {
      const ppl = [['citD', -1.8], ['citE', -1.2], ['citF', -0.6], ['zela', 0], ['citG', 0.6], ['civA', 1.2], ['workA', 1.8]];
      ppl.forEach(([w, x], i) => {
        const z = 1.0 + (i % 2) * 1.2, jb = jump(f, i);
        A(w, { L: 'up', R: 'up', expr: i % 2 ? 'shock' : 'stern', facing: x < 0 ? 1 : -1, bob: jb, tilt: q(3 * Math.sin(f * 0.3 + i), 1) }, [PX + x, DECK, z], 140 + i, { s: 0.8 });
        for (const sd of [-1, 1]) if ((i + (sd > 0 ? 1 : 0)) % 2 === 0) { const k = q(f * 0.12 + i, 2); out.push(FXC('tr' + i + sd + k, (p) => T.fxTorch(p, k), [PX + x + sd * 0.3, 1.0 + jb * 1.5 * 0.8, z + 0.05], 0.46, { order: 4, blob: false })); }
      });
      break;
    }
    case 'arrest': {
      const taken = f >= 826, mv = M.smooth(ramp(f, 832, 845));
      const sx = PX + lerp(0, 2.6, mv);
      A('legion', { L: 'reach', R: 'hang', lift: 0.3, expr: 'stern', facing: 1 }, [sx - 1.0, DECK, 0.5], 151, { s: 1.05 });
      A('legion', { L: 'hang', R: 'reach', lift: 0.3, expr: 'stern', facing: -1 }, [sx + 1.0, DECK, 0.5], 152, { s: 1.05 });
      A(taken ? 'preso' : 'papa', { L: 'up', R: 'up', expr: taken ? 'nervous' : 'shock', facing: 0, mitreTilt: 14, headTilt: q(4 * Math.sin(f * 0.8), 1) }, [sx, DECK, 0.7], 153, { s: 1.0 });
      [['citD', -1.7], ['citE', -1.0], ['citF', 1.2], ['citG', 1.9]].forEach(([w, x], i) => A(w, { L: 'up', R: 'up', expr: 'grin', facing: x < 0 ? 1 : -1, bob: jump(f, i) }, [PX + x, DECK, -2.0], 160 + i, { s: 0.9 }));
      if (f >= 821) { const k = popAt(f, 821, 9); out.push(FXC('hc' + k, (p) => T.fxHandcuffs(p, k), [sx, yAt(0.95, 500, 0.5), 1.6], 0.5 * k, { order: 6 })); }
      if (f >= 826 && f < 838) { const k = q((f - 826) / 12, 2); out.push(FXC('mt' + k, (p) => T.fxDust(p, k, '#f4efe0'), [sx, yAt(2.4, 500, 1.0), 1.4], 1.0, { order: 6 })); }
      break;
    }
    case 'cell': case 'judge': {
      const col = ramp(f, 866, 884);
      const lying = S.id === 'judge' || f >= 884;
      const dead = f >= 870;
      const x0 = lerp(CX - 0.2, CX - 1.1, M.smooth(col)), y0 = lerp(DECK, 0.68, M.smooth(col));
      A('preso', { L: lying ? 'hang' : 'cheek', R: 'hang', expr: dead ? 'dead' : f > 858 ? 'shock' : 'nervous', facing: 0, blink: dead ? 0 : undefined }, [x0, y0, -3.5], 171, { s: 1.0, roll: lerp(0, -88, M.smooth(col)) * Math.PI / 180, blob: !lying });
      break;
    }
    case 'annul': {
      corpse({}, { s: 1.0 });
      const pl = popAt(f, 898, 10), st = q(ramp(f, 939, 947), 2);
      const cheer = f >= 947;
      [['bispoA', -1.7], ['bispoC', 1.7]].forEach(([w, x], i) => A(w, { L: cheer ? 'up' : 'hang', R: cheer ? 'up' : 'hang', expr: cheer ? 'laugh' : 'stern', facing: x < 0 ? 1 : -1, bob: cheer ? jump(f, i) : 0 }, [x, DECK, -2.6], 181 + i, { s: 0.92 }));
      out.push(FXC('sen' + pl, (p) => T.fxLabel(p, [PT ? 'SENTENÇA:' : 'VERDICT:', PT ? 'CULPADO' : 'GUILTY'], { w: 600, h: 340, rot: 2, bg: '#f6ecd2' }), [0, yAt(3.0, 500, 1.1), -1.0], 1.1 * pl, { order: 5 }));
      if (f >= 939) out.push(FXC('stp' + st, (p) => T.fxStamp(p, st, PT ? 'ANULADO' : 'ANNULLED'), [0, yAt(3.0, 500, 1.1), -0.9], 1.0, { order: 8 }));
      break;
    }
    case 'empty': {
      const pl = popAt(f, 1030, 10), gt = q(ramp(f, 1050, 1056), 2);
      out.push(FXC('def' + pl, (p) => T.fxLabel(p, [PT ? 'DEFESA' : 'DEFENSE'], { w: 520, h: 200, rot: 0, bg: '#f6ecd2' }), [-2.2, yAt(1.9, 500, 0.7), -2.0], 0.7 * pl, { order: 5 }));
      if (f >= 1050 && f < 1066) out.push(FXC('gv3' + gt, (p) => T.fxGavel(p, gt), [-2.7, yAt(1.45, 500, 0.7), -2.0], 0.7, { order: 8 }));
      break;
    }
  }
  return out.map((a) => (a.tint === undefined && tint !== '#ffffff' ? { ...a, tint } : a));
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'empty') for (let i = 0; i < 2; i++) { const k = q(((f - 1033 + i * 20) / 60) % 1, 2); if (f > 1033) out.push(FXC('tw' + i + k, (p) => T.fxDust(p, k, '#bfae88'), [lerp(-3, 3, k), yAt(0.4, 500, 0.5), 1.0 - i * 1.4], 0.5, { order: 6 })); }
  return out;
};
