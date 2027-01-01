// "A Guerra do Porco" (Pig War, 1859) — timed to voice.mp3 (36.44 s, 30 fps, 1093 frames)
// Phrases (frames): 0-107 "Um porco quase causou uma guerra entre os EUA e a Inglaterra." | 128-177 "Em 1859," | 182-210 "nas ilhas San Juan," |
// 218-268 "ninguém sabia de quem era a fronteira." | 288-388 "Um fazendeiro americano viu um porco inglês na horta dele e atirou." | 406-462 "A Inglaterra ameaçou prender o fazendeiro." |
// 481-523 "Os americanos mandaram soldados." | 541-578 "Os ingleses mandaram mais:" | 585-660 "mais de dois mil homens e cinco navios de guerra." |
// 677-702 "Dois exércitos," | 713-733 "um porco morto," | 746-795 "e ninguém querendo dar o primeiro tiro." | 815-828 "No fim," | 834-868 "ninguém morreu em combate." |
// 880-893 "Só o porco." | 914-995 "A disputa só acabou em 1871," | 1006-1079 "quando um árbitro alemão deu as ilhas para os Estados Unidos."
import { M, idle, blinkAt, q, camFromKeys, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1093, DECK = 0.05;
export const SX = 300;
const PT = typeof location !== 'undefined' && (location.hash || '').includes('pt');
export const SHOTS = [
  { id: 'hookA', a: 0, b: 59, light: 'sunny' }, { id: 'hookB', a: 60, b: 127, light: 'day' },
  { id: 'year', a: 128, b: 181, light: 'sunny' }, { id: 'islands', a: 182, b: 217, light: 'sunny' },
  { id: 'border', a: 218, b: 287, light: 'day' }, { id: 'shoot', a: 288, b: 405, light: 'day' },
  { id: 'threat', a: 406, b: 480, light: 'day' }, { id: 'usarm', a: 481, b: 540, light: 'day' },
  { id: 'brarm', a: 541, b: 584, light: 'day' }, { id: 'fleet', a: 585, b: 676, light: 'sunny' },
  { id: 'armies', a: 677, b: 712, light: 'day' }, { id: 'deadpig', a: 713, b: 745, light: 'grey' },
  { id: 'standoff', a: 746, b: 814, light: 'grey' }, { id: 'nodeaths', a: 815, b: 879, light: 'sunny' },
  { id: 'onlypig', a: 880, b: 913, light: 'grey' }, { id: 'years', a: 914, b: 1005, light: 'day' },
  { id: 'arb', a: 1006, b: 1050, light: 'study' }, { id: 'usflag', a: 1051, b: 1092, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const smooth = M.smooth;

// ---------- lights ----------
const BASE = { waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
export const LIGHTS = {
  day: { ...BASE, az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 90, fogFar: 900, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 22 },
  sunny: { ...BASE, az: 200, el: 38, sky: '#bcd8f5', ground: '#8a8c62', hemi: 1.2, sun: '#fff0d0', sunI: 2.6, fog: '#d6e6f2', fogNear: 120, fogFar: 1000, skyTop: '#2f86e0', skyHor: '#d2e6f6', sat: 1.18, vig: 0.18, shadowExt: 26 },
  golden: { ...BASE, az: 20, el: 14, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 70, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 26 },
  grey: { ...BASE, az: 110, el: 40, sky: '#b8bfcb', ground: '#7a7466', hemi: 1.25, sun: '#e8e6e0', sunI: 1.1, fog: '#c5ccd6', fogNear: 60, fogFar: 700, skyTop: '#8e98a8', skyHor: '#c9cfd8', sat: 0.8, vig: 0.32, shadowExt: 22 },
  study: { ...BASE, az: 200, el: 55, sky: '#f1e6cf', ground: '#8a7d68', hemi: 1.45, sun: '#ffe9c4', sunI: 0.8, fog: '#e8dcc0', fogNear: 80, fogFar: 600, skyTop: '#e8dcc0', skyHor: '#e8dcc0', sat: 1.05, vig: 0.3, shadowExt: 20 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const CAMS = {
  hookA: [{ f: 0, pos: [3.4, 1.9, 4.4], look: [0.7, 0.5, -1.9], fov: 38 }, { f: 59, pos: [2.6, 1.6, 3.4], look: [0.7, 0.55, -1.9], fov: 36 }],
  hookB: [{ f: 60, pos: [-5.9, 1.7, 9.5], look: [-5.9, 1.6, 4], fov: 42 }, { f: 80, pos: [-5.9, 1.7, 9.5], look: [-5.9, 1.6, 4], fov: 42 }, { f: 94, pos: [0, 1.5, 9], look: [0, 0.9, 5.4], fov: 40, ease: 'smooth' }, { f: 112, pos: [5.9, 1.7, 9.5], look: [5.9, 1.6, 4], fov: 42, ease: 'smooth' }, { f: 127, pos: [5.9, 1.7, 9.5], look: [5.9, 1.6, 4], fov: 42 }],
  year: [{ f: 128, pos: [0, 3.0, 27], look: [0, 3.0, 10], fov: 46 }, { f: 181, pos: [0, 3.0, 25], look: [0, 3.0, 10], fov: 44 }],
  islands: [{ f: 182, pos: [0, 1.7, 30], look: [0, 1.9, 15.6], fov: 52 }, { f: 217, pos: [0, 1.8, 23.5], look: [0, 1.9, 15.6], fov: 48 }],
  border: [{ f: 218, pos: [0, 1.9, 7.4], look: [0, 2.5, 1.5], fov: 46 }, { f: 287, pos: [0, 1.9, 6.4], look: [0, 2.5, 1.5], fov: 44 }],
  shoot: [{ f: 288, pos: [0, 1.7, 7.2], look: [0, 1.0, -0.6], fov: 44 }, { f: 380, pos: [0, 1.6, 6.2], look: [0, 1.0, -0.6], fov: 42 }, { f: 405, pos: [0.2, 1.5, 5.8], look: [0.2, 0.9, -0.8], fov: 42 }],
  threat: [{ f: 406, pos: [0, 1.7, 6.2], look: [0, 1.6, 0.3], fov: 46 }, { f: 480, pos: [0, 1.7, 5.4], look: [0, 1.6, 0.3], fov: 44 }],
  usarm: [{ f: 481, pos: [-7.8, 1.8, 10.5], look: [-7.8, 1.5, 2.5], fov: 52 }, { f: 540, pos: [-1.9, 1.8, 10.5], look: [-1.9, 1.5, 2.5], fov: 52 }],
  brarm: [{ f: 541, pos: [8.4, 1.8, 10.5], look: [8.4, 1.5, 2.5], fov: 52 }, { f: 584, pos: [4.1, 1.8, 10.5], look: [4.1, 1.5, 2.5], fov: 52 }],
  fleet: [{ f: 585, pos: [0, 2.6, 15], look: [0, 3.6, -40], fov: 56 }, { f: 676, pos: [0, 2.8, 13], look: [0, 3.6, -40], fov: 56 }],
  armies: [{ f: 677, pos: [0, 2.3, 21], look: [0, 1.6, 2], fov: 54 }, { f: 712, pos: [0, 2.1, 17], look: [0, 1.6, 2], fov: 50 }],
  deadpig: [{ f: 713, pos: [2.2, 1.7, 3.8], look: [0.7, 0.35, -1.9], fov: 38 }, { f: 745, pos: [1.9, 1.5, 3.2], look: [0.7, 0.35, -1.9], fov: 34 }],
  standoff: [{ f: 746, pos: [0, 1.9, 13.5], look: [0, 1.6, 2.4], fov: 52 }, { f: 814, pos: [0, 1.9, 12], look: [0, 1.6, 2.4], fov: 50 }],
  nodeaths: [{ f: 815, pos: [0, 2.0, 13.5], look: [0, 2.0, 2.4], fov: 52 }, { f: 879, pos: [0, 2.0, 12], look: [0, 2.1, 2.4], fov: 50 }],
  onlypig: [{ f: 880, pos: [2.4, 1.8, 4.6], look: [0.9, 0.7, -1.9], fov: 40 }, { f: 913, pos: [2.0, 1.6, 3.8], look: [0.8, 0.6, -1.9], fov: 36 }],
  years: [{ f: 914, pos: [0, 2.0, 13], look: [0, 2.2, 2], fov: 48 }, { f: 1005, pos: [0, 2.1, 11], look: [0, 2.3, 2], fov: 46 }],
  arb: [{ f: 1006, pos: [SX + 0.3, 2.4, 6.0], look: [SX, 2.6, -1.0], fov: 42 }, { f: 1050, pos: [SX + 0.1, 2.3, 5.0], look: [SX, 2.6, -1.0], fov: 40 }],
  usflag: [{ f: 1051, pos: [0, 2.0, 12], look: [0, 2.9, 3.6], fov: 52 }, { f: 1092, pos: [0, 2.3, 11.5], look: [0, 3.4, 3.6], fov: 52 }],
};
const KICKS = [{ f: 386, a: 0.07 }, { f: 1030, a: 0.03 }, { f: 1060, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  const c = camFromKeys(K, f, { creep: 0.0006, kicks: KICKS.filter((k) => k.f >= S.a && k.f <= S.b) });
  c.flash = f >= 384 && f < 388 ? (1 - (f - 384) / 4) * 0.8 : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DOF = {
  hookA: [[0.7, 0.5, -1.9], 9], hookB: [[0, 2, 2.2], 4], year: [[0, 2.2, 14], 3], islands: [[0, 1.9, 15.6], 4], border: [[0, 2, 2], 5], shoot: [[-0.5, 1.1, 0], 6],
  threat: [[0, 1.6, 0.3], 5], usarm: [[-1.5, 1.4, 2.5], 4], brarm: [[1.5, 1.4, 2.5], 4], fleet: [[0, 3, -50], 2], armies: [[0, 1.4, 2], 2], deadpig: [[0.7, 0.4, -1.9], 9],
  standoff: [[0, 1.6, 2], 2], nodeaths: [[0, 1.8, 2], 2], onlypig: [[0.7, 0.45, -1.9], 9], years: [[0, 2.2, 3], 4], arb: [[SX, 2.2, -1.2], 7], usflag: [[0, 3.8, 3.5], 3],
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = DOF[S.id] || [C.look, 0]; return { focus: dist(C.pos, d[0]), cinf: d[1], near: 1 }; };

// ---------- world state ----------
const easeO = M.easeOut;
export const worldAt = (f) => ({
  ships: [0, 1, 2, 3, 4].map((i) => easeO(ramp(f, 624 + i * 7, 642 + i * 7))),
  vp: f >= 1051 ? easeO(ramp(f, 1054, 1085)) : -1, sign: (f >= 128 && f <= 217),
});

// ---------- actors ----------
const actor = (T, f, who, o, pos, seed, ex = {}) => {
  const id = idle(f, seed), oo = { seed: 3 + (seed % 5), bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), blink: blinkAt(f, seed), ...o };
  return { key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], ...ex };
};
const pig = (T, f, o, pos, s = 1.3, ex = {}) => {
  const oo = { chew: q(0.5 + 0.5 * Math.sin(f * 0.6), 1), blink: blinkAt(f, 5), ear: Math.round(5 * Math.sin(f * 0.23)), bob: q(0.5 + 0.5 * Math.sin(f * 0.12), 1), tail: q(Math.sin(f * 0.3), 1), ...o };
  return { key: 'pg' + JSON.stringify(oo), draw: (p) => T.pigCard(p, oo), x: pos[0], y: pos[1], z: pos[2], s, ...ex };
};
const FXC = (key, draw, pos, s = 1, ex = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...ex });
const popAt = (f, a, d = 9) => q(Math.max(0.01, M.back(ramp(f, a, a + d))), 2);
const walk = (f, k = 0.05, ph = 0) => q(((f * k + ph) % 1), 2);
const jump = (f, s) => q(Math.abs(Math.sin((f + s * 7) * 0.33)) * 0.13, 2);
const wob = (f, s) => q(3 * Math.sin((f + s * 11) * 0.12), 1);
// y of card origin so that a design-space point (300, py) lands at world height yc  (card s)
const yAt = (yc, py, s) => yc - (975 - py) * 0.00225 * s;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], A = (...a) => out.push(actor(T, f, ...a));
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  const PIGP = [0.7, DECK, -1.9];
  switch (S.id) {
    case 'hookA': out.push(pig(T, f, { leaf: true }, PIGP, 1.3)); break;
    case 'hookB': {
      A('usSol', { L: 'hang', R: 'hang', expr: 'stern', facing: 1 }, [-6.5, DECK, 3.6], 11, { s: 0.85 });
      A('usSol2', { L: 'cross', R: 'cross', expr: 'stubborn', facing: 1 }, [-5.2, DECK, 4.4], 12, { s: 0.85 });
      A('redc', { L: 'hang', R: 'hang', expr: 'stern', facing: -1 }, [6.5, DECK, 3.6], 13, { s: 0.85 });
      A('redc2', { L: 'cross', R: 'cross', expr: 'stubborn', facing: -1 }, [5.2, DECK, 4.4], 14, { s: 0.85 });
      out.push(pig(T, f, { leaf: true }, [0, DECK, 5.4], 0.85));
      break;
    }
    case 'year': {
      const pop = popAt(f, 128, 12);
      out.push(FXC('cal' + pop, (p) => T.fxCalendar(p, { mes: PT ? 'ANO' : 'YEAR', ano: '1859', pop }), [0, yAt(3.5, 520, 1.2), 18.5], 1.2));
      break;
    }
    case 'islands': break;
    case 'border': {
      const p1 = popAt(f, 218, 10), q1 = q(ramp(f, 238, 250), 2), q2 = q(ramp(f, 252, 264), 2);
      out.push(FXC('map' + p1, (p) => T.fxMap(p, { pop: p1, rot: -3 }), [0, yAt(3.9, 500, 1.2), 1.0], 1.2, { order: 3 }));
      A('usSol', { L: 'hang', R: f > 232 ? 'point' : 'hang', expr: f > 232 ? 'stubborn' : 'neutral', facing: 1 }, [-0.85, DECK, 2.4], 21, { s: 0.9 });
      A('redc', { L: f > 232 ? 'point' : 'hang', R: 'hang', expr: f > 232 ? 'stubborn' : 'neutral', facing: -1 }, [0.85, DECK, 2.4], 22, { s: 0.9 });
      if (f >= 238) out.push(FXC('qa' + q1, (p) => T.fxQ(p, q1), [-0.85, yAt(3.3, 500, 0.4), 2.2], 0.5, { order: 6 }));
      if (f >= 252) out.push(FXC('qb' + q2, (p) => T.fxQ(p, q2, '#f4f1e6'), [0.85, yAt(3.3, 500, 0.4), 2.2], 0.5, { order: 6 }));
      break;
    }
    case 'shoot': {
      const FX_ = -1.1, fs = 0.85, dead = f >= 386;
      const see = f >= 336, aim = f >= 366;
      A('fazend', { L: 'hang', R: aim ? 'reach' : see ? 'point' : 'hang', lift: 0.55, expr: aim ? 'stern' : see ? 'shock' : 'neutral', facing: 1, look: see ? 0.5 : 0, blink: see ? 0 : undefined }, [FX_, DECK, 0.7], 31, { s: fs });
      if (aim) out.push(FXC('rifle', (p) => T.fxRifle(p), [FX_ + 0.78, yAt(0.88, 520, 1.15), 0.75], 1.15, { order: 4, blob: false }));
      out.push(dead ? pig(T, f, { dead: true }, PIGP, 1.3) : pig(T, f, { leaf: f < 336, chew: f < 336 ? undefined : 0, blink: f >= 370 ? 0 : undefined }, PIGP, 1.3));
      if (f >= 384 && f < 402) { const t = q((f - 384) / 12, 2); out.push(FXC('bang' + t, (p) => T.fxBang(p, Math.min(1, (f - 384) / 4)), [0.2, yAt(1.9, 500, 0.9), -1.5], 0.9, { order: 7 })); }
      break;
    }
    case 'threat': {
      const hc = popAt(f, 438, 10);
      A('fazend', { L: 'up', R: 'up', expr: 'nervous', facing: 1 }, [-0.95, DECK, 0.7], 41, { s: 0.85 });
      A('brOff', { L: f > 414 ? 'point' : 'hip', R: 'hip', expr: 'stern', facing: -1 }, [0.95, DECK, 0.3], 42, { s: 0.9 });
      A('redc', { L: 'cross', R: 'cross', expr: 'stubborn', facing: -1 }, [2.0, DECK, -0.6], 43, { s: 0.8 });
      A('redc2', { L: 'cross', R: 'cross', expr: 'stern', facing: -1 }, [2.9, DECK, -0.4], 44, { s: 0.8 });
      if (f >= 438) out.push(FXC('hc' + hc, (p) => T.fxHandcuffs(p, hc), [0, yAt(3.1, 500, 0.8), 0.4], 0.8, { order: 6 }));
      break;
    }
    case 'usarm': {
      const t = f - 481, xs = [-9.6, -8.4, -7.2, -6.0];
      const who = ['usCap', 'usSol', 'usSol2', 'usSol'];
      xs.forEach((x0, i) => A(who[i], { step: walk(f, 0.06, i * 0.3), facing: 1, expr: i ? 'neutral' : 'grin', L: 'hang', R: i === 1 ? 'up' : 'hang' }, [x0 + t * 0.1, DECK, 2.2 + (i % 2) * 0.9], 50 + i, { s: 0.85 }));
      out.push(FXC('flgus', (p) => T.fxFlagSmall(p, 'us'), [-8.4 + t * 0.1 + 0.55, yAt(3.15, 500, 0.4), 3.0], 0.4, { order: 4 }));
      break;
    }
    case 'brarm': {
      const t = f - 541, xs = [9.6, 8.4, 7.2, 6.0, 10.8];
      const who = ['brOff', 'redc', 'redc2', 'redc', 'redc2'];
      xs.forEach((x0, i) => A(who[i], { step: walk(f, 0.06, i * 0.3), facing: -1, expr: i ? 'stern' : 'grin', L: 'hang', R: 'hang' }, [x0 - t * 0.1, DECK, 2.2 + (i % 2) * 0.9], 60 + i, { s: 0.85 }));
      break;
    }
    case 'fleet': {
      const rows = [[-3.4, -2.2, -1, 0.1, 1.2, 2.3, 3.4], [-2.8, -1.6, -0.5, 0.6, 1.7, 2.8]];
      const who = ['redc', 'redc2', 'redc', 'brOff', 'redc2', 'redc', 'redc2'];
      rows.forEach((r, ri) => r.forEach((x, i) => { const pop = f > 590 + ri * 6 + i * 2 ? 1 : 0; if (pop) A(who[(i + ri) % 7], { expr: 'neutral', look: 0 }, [x, DECK, 4.2 - ri * 1.4], 70 + ri * 9 + i, { s: 0.62 }); }));
      const p1 = popAt(f, 606, 10), p2 = popAt(f, 636, 10);
      if (f < 634) out.push(FXC('l1' + p1, (p) => T.fxLabel(p, ['2.000+', PT ? 'HOMENS' : 'MEN'], { w: 520, h: 300, rot: -3 }), [0, yAt(6.9, 500, 1.0), 6.4], 1.0 * p1 || 0.01, { order: 6 }));
      else out.push(FXC('l2' + p2, (p) => T.fxLabel(p, ['5', PT ? 'NAVIOS' : 'SHIPS'], { w: 520, h: 300, rot: 3, bg: '#e9d9b0' }), [0, yAt(6.9, 500, 1.0), 6.4], 1.0 * p2 || 0.01, { order: 6 }));
      break;
    }
    case 'armies': {
      const t = f - 677;
      const us = [['usCap', -3.2, 2.3, 'stern'], ['usSol', -4.6, 2.9, 'stern'], ['usSol2', -3.5, 3.6, 'nervous'], ['usSol', -5.4, 1.6, 'stern'], ['usSol2', -2.4, 2.9, 'stern']];
      const uk = [['brOff', 3.2, 2.3, 'stern'], ['redc', 4.6, 2.9, 'stern'], ['redc2', 3.5, 3.6, 'nervous'], ['redc', 5.4, 1.6, 'stern'], ['redc2', 2.4, 2.9, 'stern']];
      us.forEach(([w, x, z, e], i) => A(w, { L: 'hang', R: 'hang', expr: e, facing: 1 }, [x, DECK, z], 80 + i, { s: 0.72 }));
      uk.forEach(([w, x, z, e], i) => A(w, { L: 'hang', R: 'hang', expr: e, facing: -1 }, [x, DECK, z], 90 + i, { s: 0.72 }));
      const pop = popAt(f, 677, 10);
      out.push(FXC('vsus' + pop, (p) => T.fxFlagSmall(p, 'us'), [-4.4, yAt(4.2, 500, 0.9), 0.5], 0.9 * pop, { order: 5 }));
      out.push(FXC('vsuk' + pop, (p) => T.fxFlagSmall(p, 'uk'), [4.4, yAt(4.2, 500, 0.9), 0.5], 0.9 * pop, { order: 5 }));
      break;
    }
    case 'deadpig': case 'onlypig': {
      out.push(pig(T, f, { dead: true }, PIGP, 1.3));
      if (S.id === 'onlypig') { const pop = popAt(f, 880, 10); out.push(FXC('lab1' + pop, (p) => T.fxLabel(p, [PT ? 'MORTOS:' : 'DEAD:', PT ? '1 PORCO' : '1 PIG'], { w: 520, h: 300, rot: -4 }), [0.9, yAt(2.1, 500, 0.8), -1.0], 0.8 * pop, { order: 6 })); }
      break;
    }
    case 'standoff': {
      const t = f - 746, sh = (i) => q(1.4 * Math.sin((f + i * 5) * 0.8), 1);
      A('usCap', { L: 'hang', R: 'point', expr: 'stern', facing: 1 }, [-1.3, DECK, 2.3], 101, { s: 0.85 });
      A('usSol', { L: 'hang', R: 'hang', expr: 'nervous', facing: 1 }, [-2.4, DECK, 3.0], 102, { s: 0.72 });
      A('usSol2', { L: 'cheek', R: 'cheek', expr: 'nervous', facing: 1 }, [-3.3, DECK, 2.2], 103, { s: 0.72 });
      A('brOff', { L: 'point', R: 'hang', expr: 'stern', facing: -1 }, [1.3, DECK, 2.3], 104, { s: 0.85 });
      A('redc', { L: 'hang', R: 'hang', expr: 'nervous', facing: -1 }, [2.4, DECK, 3.0], 105, { s: 0.72 });
      A('redc2', { L: 'cheek', R: 'cheek', expr: 'nervous', facing: -1 }, [3.3, DECK, 2.2], 106, { s: 0.72 });
      out.push(pig(T, f, { dead: true }, [0, DECK, 2.6], 0.7));
      if (f >= 770) { const p1 = popAt(f, 770, 9); out.push(FXC('nofire' + p1, (p) => T.fxQ(p, p1, '#f4f1e6'), [0, yAt(3.7, 500, 0.7), 2.0], 0.7 * p1, { order: 6 })); }
      break;
    }
    case 'nodeaths': {
      const cheer = f >= 834;
      A('usCap', { L: 'hang', R: cheer ? 'wave' : 'hang', wv: f * 0.3, expr: f >= 816 ? 'grin' : 'smile', facing: 1 }, [-1.3, DECK, 2.3], 111, { s: 0.85 });
      A('usSol', { L: cheer ? 'up' : 'hang', R: cheer ? 'up' : 'hang', expr: cheer ? 'laugh' : 'smile', facing: 1, bob: cheer ? jump(f, 1) : 0 }, [-2.4, DECK, 3.0], 112, { s: 0.72 });
      A('usSol2', { L: cheer ? 'up' : 'hang', R: 'hang', expr: cheer ? 'laugh' : 'smile', facing: 1, bob: cheer ? jump(f, 2) : 0 }, [-3.3, DECK, 2.2], 113, { s: 0.72 });
      A('brOff', { L: cheer ? 'wave' : 'hang', wv: f * 0.3 + 1, R: 'hang', expr: f >= 816 ? 'grin' : 'smile', facing: -1 }, [1.3, DECK, 2.3], 114, { s: 0.85 });
      A('redc', { L: cheer ? 'up' : 'hang', R: cheer ? 'up' : 'hang', expr: cheer ? 'laugh' : 'smile', facing: -1, bob: cheer ? jump(f, 3) : 0 }, [2.4, DECK, 3.0], 115, { s: 0.72 });
      A('redc2', { L: 'hang', R: cheer ? 'up' : 'hang', expr: cheer ? 'laugh' : 'smile', facing: -1, bob: cheer ? jump(f, 4) : 0 }, [3.3, DECK, 2.2], 116, { s: 0.72 });
      out.push(pig(T, f, { dead: true }, [0, DECK, 2.6], 0.7));
      if (f >= 834) { const pop = popAt(f, 834, 10); out.push(FXC('lab0' + pop, (p) => T.fxLabel(p, [PT ? 'MORTOS EM COMBATE:' : 'KILLED IN BATTLE:', '0'], { w: 560, h: 330, rot: 3, bg: '#dff3d2' }), [0, yAt(4.6, 500, 1.15), 0.4], 1.6 * pop, { order: 6 })); }
      break;
    }
    case 'years': {
      const dz = (i, e) => ({ L: 'hang', R: 'hang', expr: 'snore', blink: 1, headTilt: q(5 * Math.sin(f * 0.1 + i), 1), facing: e });
      A('usCap', dz(0, 1), [-3.4, DECK, 2.8], 121, { s: 0.8 }); A('usSol', dz(1, 1), [-5.0, DECK, 3.2], 122, { s: 0.72 });
      A('brOff', dz(2, -1), [3.4, DECK, 2.8], 123, { s: 0.8 }); A('redc', dz(3, -1), [5.0, DECK, 3.2], 124, { s: 0.72 });
      const fl = ramp(f, 944, 966), mes = PT ? 'ANO' : 'YEAR', yr = f < 955 ? '1859' : '1871', pop = popAt(f, 914, 12);
      const k = q(Math.sin(Math.PI * fl) * 1, 2);
      out.push(FXC('cal' + yr + pop + k, (p) => T.fxCalendar(p, { mes, ano: yr, pop: pop * 1, flip: k }), [0, yAt(2.5, 520, 1.5), 3.0], 1.5, { order: 4 }));
      break;
    }
    case 'arb': {
      const happy = f >= 1022;
      A('arb', { L: 'hang', R: happy ? 'up' : 'hip', expr: happy ? 'grin' : 'stern', look: 0.2 }, [SX, 0.2, -1.3], 131, { s: 1.2 });
      if (f >= 1026) { const pop = popAt(f, 1026, 10); out.push(FXC('fus' + pop, (p) => T.fxFlagSmall(p, 'us'), [SX + 2.4, yAt(3.6, 500, 0.9), -3.5], 0.9 * pop, { order: 6 })); }
      break;
    }
    case 'usflag': {
      const jumpers = [['usCap', -1.4, 'wave'], ['usSol', -2.5, 'up'], ['usSol2', 1.5, 'up'], ['usSol', 2.6, 'up']];
      jumpers.forEach(([w, x, pose], i) => A(w, { L: pose === 'up' ? 'up' : 'hang', R: pose === 'wave' ? 'wave' : 'up', wv: f * 0.3, expr: 'laugh', facing: 1, bob: jump(f, i) }, [x, DECK, 3.4 + (i % 2) * 0.8], 141 + i, { s: 0.82, tint }));
      
      break;
    }
  }
  return out.map((a) => (a.tint === undefined && tint !== '#ffffff' ? { ...a, tint } : a));
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'years') for (const [i, x] of [[0, -3.4], [1, 3.4]]) { const t = q(((f - 914) / 45 + i * 0.5) % 1, 2); out.push(FXC('z' + i + t, (p) => T.fxZ(p, t), [x, 2.2, 2.6], 0.6)); }
  if (S.id === 'usflag') for (let i = 0; i < 3; i++) { const k = q(((f - 1051) * 0.012 + i * 0.33) % 1, 2); out.push(FXC('cf' + i + k, (p) => T.fxConfetti(p, k, i + 1), [-3 + i * 3, 0.8, 1.2 - i * 0.2], 1.9, { order: 6 })); }
  return out;
};
