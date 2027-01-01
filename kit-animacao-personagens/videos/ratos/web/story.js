// "O Advogado Que Defendeu os Ratos" — timed to voice.mp3 (32.99 s, 30 fps, 990 frames)
import { M, idle, blinkAt, q, camFromKeys, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 990, DECK = 0.05;
const PT = typeof location !== 'undefined' && (location.hash || '').includes('pt');
const HX = 0, FX = 300, VX = 600;
export const SHOTS = [
  { id: 'hookA', a: 0, b: 27, light: 'hall' }, { id: 'hookB', a: 28, b: 90, light: 'hall' }, { id: 'real', a: 91, b: 121, light: 'hall' },
  { id: 'century', a: 122, b: 178, light: 'day' }, { id: 'barley', a: 179, b: 234, light: 'day' }, { id: 'church', a: 235, b: 306, light: 'day' },
  { id: 'lawyer', a: 307, b: 401, light: 'hall' }, { id: 'argue', a: 402, b: 466, light: 'hall' }, { id: 'notw', a: 467, b: 546, light: 'hall' },
  { id: 'danger', a: 547, b: 613, light: 'dusk' }, { id: 'cats', a: 614, b: 691, light: 'dusk' }, { id: 'more', a: 692, b: 732, light: 'hall' },
  { id: 'accept', a: 733, b: 772, light: 'hall' }, { id: 'delay', a: 773, b: 872, light: 'hall' }, { id: 'famous', a: 873, b: 989, light: 'hallGold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const smooth = M.smooth;
const BASE = { waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
const IN = { ...BASE, az: 160, el: 50, sky: '#f2e6cf', ground: '#8a7a60', hemi: 1.3, sun: '#fff1dc', sunI: 1.3, fog: '#e8dcc0', fogNear: 50, fogFar: 420, skyTop: '#e8dcc0', skyHor: '#e8dcc0', sat: 1.08, vig: 0.28, shadowExt: 24 };
export const LIGHTS = {
  hall: IN,
  hallGold: { ...IN, el: 30, sun: '#ffb46c', sunI: 2.0, sky: '#f0d4a8', fog: '#f0c890', skyTop: '#f0c890', skyHor: '#f0c890', gain: '#fff0dc', sat: 1.14, vig: 0.3 },
  day: { ...BASE, az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 90, fogFar: 900, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.2, shadowExt: 26 },
  dusk: { ...BASE, az: 30, el: 12, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ff9a5c', sunI: 2.6, fog: '#e8a070', fogNear: 40, fogFar: 320, skyTop: '#4a4a90', skyHor: '#ff9a5c', sat: 1.15, gain: '#fff0e0', vig: 0.3, shadowExt: 26 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const P = (x, y, z, o = 0) => [o + x, y, z];
const CAMS = {
  hookA: [{ f: 0, pos: P(3.0, 1.4, 1.8), look: P(3.0, 1.2, -2.7), fov: 36 }, { f: 27, pos: P(3.0, 1.5, 3.4), look: P(3.0, 1.25, -2.7), fov: 38 }],
  hookB: [{ f: 28, pos: P(3.0, 1.5, 3.4), look: P(3.0, 1.25, -2.7), fov: 38 }, { f: 90, pos: P(2.0, 2.2, 5.8), look: P(1.9, 1.4, -4), fov: 54, ease: 'smooth' }],
  real: [{ f: 91, pos: P(0.5, 2.3, -3.2), look: P(0, 2.1, -7.8), fov: 34 }, { f: 121, pos: P(0.3, 2.25, -3.9), look: P(0, 2.1, -7.8), fov: 32 }],
  century: [{ f: 122, pos: P(0, 2.6, 9.4, VX), look: P(0, 3.0, -6, VX), fov: 46 }, { f: 178, pos: P(0, 2.7, 8.2, VX), look: P(0, 3.0, -6, VX), fov: 44 }],
  barley: [{ f: 179, pos: P(0.4, 1.5, 4.6, FX), look: P(0.4, 0.9, -1.5, FX), fov: 48 }, { f: 234, pos: P(0.5, 1.3, 3.6, FX), look: P(0.5, 0.8, -1.5, FX), fov: 44 }],
  church: [{ f: 235, pos: P(0, 2.3, 6.0, VX), look: P(0, 2.5, -10.4, VX), fov: 40 }, { f: 306, pos: P(0.4, 2.5, 3.6, VX), look: P(0.6, 2.6, -10.4, VX), fov: 36 }],
  lawyer: [{ f: 307, pos: P(-0.2, 2.0, 5.4), look: P(-0.2, 1.4, -3.2), fov: 62 }, { f: 401, pos: P(-0.2, 1.9, 4.4), look: P(-0.2, 1.35, -3.2), fov: 58 }],
  argue: [{ f: 402, pos: P(-1.6, 1.9, 0.4), look: P(-1.6, 1.5, -3.4), fov: 36 }, { f: 466, pos: P(-1.5, 1.85, -0.3), look: P(-1.6, 1.5, -3.4), fov: 32 }],
  notw: [{ f: 467, pos: P(0.4, 1.9, 4.8), look: P(0.4, 1.3, -3.2), fov: 58 }, { f: 546, pos: P(0.4, 1.8, 3.8), look: P(0.4, 1.3, -3.2), fov: 54 }],
  danger: [{ f: 547, pos: P(0, 1.6, 7.0, VX), look: P(0, 1.1, -1, VX), fov: 44 }, { f: 613, pos: P(0, 1.4, 5.6, VX), look: P(0.3, 1.0, -1, VX), fov: 40 }],
  cats: [{ f: 614, pos: P(0, 1.7, 7.2, VX), look: P(0, 1.4, -3.5, VX), fov: 48 }, { f: 691, pos: P(0, 1.6, 5.8, VX), look: P(0, 1.4, -3.5, VX), fov: 44 }],
  more: [{ f: 692, pos: P(-1.2, 1.9, 2.8), look: P(-1.2, 1.5, -3.4), fov: 46 }, { f: 732, pos: P(-1.2, 1.85, 2.2), look: P(-1.2, 1.5, -3.4), fov: 44 }],
  accept: [{ f: 733, pos: P(0.3, 2.3, -3.0), look: P(0, 2.2, -7.8), fov: 34 }, { f: 772, pos: P(0.3, 2.3, -3.6), look: P(0, 2.2, -7.8), fov: 32 }],
  delay: [{ f: 773, pos: P(0.8, 2.3, 7.0), look: P(0.8, 1.5, -4), fov: 56 }, { f: 872, pos: P(0.8, 2.1, 6.0), look: P(0.8, 1.5, -4), fov: 54 }],
  famous: [{ f: 873, pos: P(0.6, 1.8, 5.0), look: P(0.6, 1.5, -2), fov: 54 }, { f: 989, pos: P(0.6, 2.1, 6.2), look: P(0.6, 1.6, -2), fov: 56 }],
};
const KICKS = [{ f: 97, a: 0.06 }, { f: 750, a: 0.05 }];
export const camAt = (f) => { const S = shotAt(f), K = CAMS[S.id]; const c = camFromKeys(K, f, { creep: 0.0006, kicks: KICKS.filter((k) => k.f >= S.a && k.f <= S.b) }); c.flash = 0; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DOF = { hookA: [P(3, 0.95, -2.7), 8], hookB: [P(2, 1.2, -2.5), 3], real: [P(0, 2.1, -7.8), 9], century: [P(0, 3, 2, VX), 3], barley: [P(0, 1.0, -1.8, FX), 5], church: [P(0.6, 2.4, -9.6, VX), 6], lawyer: [P(0.9, 1.3, -3.2), 3], argue: [P(-1.6, 1.6, -3.4), 9], notw: [P(0.7, 1.3, -3.2), 4], danger: [P(0, 1.1, 0.4, VX), 6], cats: [P(0, 3.4, -5, VX), 4], more: [P(-1.4, 1.6, -3.4), 7], accept: [P(0, 2.2, -7.8), 9], delay: [P(1, 1.6, -3, 0), 2], famous: [P(0.8, 1.7, -2, 0), 3] };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = DOF[S.id] || [C.look, 0]; return { focus: dist(C.pos, d[0]), cinf: d[1], near: 1 }; };
export const worldAt = (f) => ({});

const actor = (T, f, who, o, pos, seed, ex = {}) => {
  const id = idle(f, seed), oo = { seed: 3 + (seed % 5), bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), blink: blinkAt(f, seed), ...o };
  return { key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], ...ex };
};
const crit = (T, f, kind, o, pos, seed, ex = {}) => {
  const id = idle(f, seed), oo = { bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), blink: blinkAt(f, seed), tw: q(f * 0.12 + seed, 1), ...o };
  return { key: kind + JSON.stringify(oo), draw: (p) => (kind === 'rat' ? T.drawRat(p, oo) : T.drawCat(p, oo)), x: pos[0], y: pos[1], z: pos[2], s: 0.55, ...ex };
};
const FXC = (key, draw, pos, s = 1, ex = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...ex });
const popAt = (f, a, d = 9) => q(Math.max(0.01, M.back(ramp(f, a, a + d))), 2);
const walk = (f, k = 0.05, ph = 0) => q(((f * k + ph) % 1), 2);
const jump = (f, s) => q(Math.abs(Math.sin((f + s * 7) * 0.33)) * 0.13, 2);
const yAt = (yc, py, s) => yc - (975 - py) * 0.00225 * s;
const BENCH = 0.8, DOCK = 0.4;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], A = (...a) => out.push(actor(T, f, ...a)), C = (...a) => out.push(crit(T, f, ...a));
  const judge = (o = {}) => A('juiz', { L: 'hang', R: 'hang', expr: 'stern', facing: 0, ...o }, [HX, BENCH, -7.8], 5, { s: 1.35 });
  const rats = (e, fn) => [2.2, 3.0, 3.8].forEach((x, i) => C('rat', { expr: e, L: 'hang', R: 'hang', ...(fn ? fn(i) : {}) }, [x, DOCK, -2.8 - (i % 2) * 0.1], 11 + i, { s: 0.55 }));
  const lawyer = (o = {}, pos = [-1.6, DECK, -3.4]) => A('adv', { L: 'hang', R: 'hang', expr: 'stern', facing: 0, ...o }, pos, 21, { s: 0.95 });
  const crowd = () => [['citD', -2.5, 0.6], ['civB', -3.3, -0.3], ['citF', 2.7, 0.9], ['workA', 3.5, -0.2]].forEach(([w, x, z], i) => A(w, { L: 'hang', R: 'hang', expr: 'neutral', facing: x < 0 ? 1 : -1 }, [x, DECK, z], 40 + i, { s: 0.85 }));
  switch (S.id) {
    case 'hookA': rats('sad', null); break;
    case 'hookB': { judge(f > 62 ? { R: 'lift' } : {}); rats('sad', (i) => ({ expr: i === 1 ? 'shock' : 'sad' })); crowd(); break; }
    case 'real': { const t = q(Math.min(1, (f - 96) / 3), 2); judge({ L: 'hang', R: 'hang', expr: 'stern', headTilt: q(f > 95 ? -4 * Math.exp(-(f - 96) * 0.15) : 0, 1) });
      if (f >= 94 && f < 112) out.push(FXC('gv' + t, (p) => T.fxGavel(p, t), [-0.9, yAt(1.55, 790, 1.0), -6.4], 1.0, { order: 7 })); break; }
    case 'century': {
      const pop = popAt(f, 123, 12);
      out.push(FXC('cal' + pop, (p) => T.fxCalendar(p, { mes: PT ? 'SÉCULO' : 'CENTURY', ano: 'XVI', pop }), [VX, yAt(3.2, 520, 1.3), 2.0], 1.3));
      [['citD', -2.2, 1.6], ['civB', 2.2, 2.2], ['workA', -1.2, 2.8], ['citF', 1.4, 1.2]].forEach(([w, x, z], i) => A(w, { L: 'hang', R: 'hang', expr: 'neutral', facing: x < 0 ? 1 : -1 }, [VX + x, DECK, z], 40 + i, { s: 0.85 }));
      A('priest', { L: 'hang', R: 'hang', expr: 'neutral', facing: 0 }, [VX - 0.8, DECK, -9.4], 48, { s: 0.9 }); break; }
    case 'barley': {
      [[0.0, -1.6], [0.8, -2.0], [1.5, -1.5]].forEach(([x, z], i) => C('rat', { expr: 'grin', L: 'hold', R: 'hang', chew: f % 6 < 3, bob: q(0.01 * Math.sin(f * 1.2 + i), 3), headTilt: q(5 * Math.sin(f * 0.8 + i), 1) }, [FX + x, DECK, z], 61 + i, { s: 0.7 }));
      A('fazend', { L: 'up', R: 'cheek', expr: f > 200 ? 'shock' : 'neutral', facing: 1 }, [FX - 0.9, DECK, 0.4], 64, { s: 0.8 }); break; }
    case 'church': {
      const pop = popAt(f, 262, 10), hit = Math.sin(f * 0.9) > 0;
      A('priest', { L: 'hang', R: f < 262 ? 'wave' : 'point', wv: f * 0.9, expr: 'stern', facing: 1 }, [VX + 1.6, DECK, -9.6], 71, { s: 1.0 });
      A('juiz', { L: 'hang', R: 'hang', expr: 'stern', facing: -1 }, [VX - 0.9, DECK, -8.8], 72, { s: 1.0 });
      if (f >= 262) out.push(FXC('proc' + pop, (p) => T.fxLabel(p, [PT ? 'PROCESSO' : 'TRIAL'], { w: 560, h: 200, rot: -3, bg: '#d42f2f', fg: '#ffffff' }), [VX, yAt(5.2, 500, 1.3), -9.0], 1.3 * pop, { order: 8 }));
      break; }
    case 'lawyer': {
      const enter = M.smooth(ramp(f, 310, 346)), lx = lerp(-6.0, -1.6, enter), walking = f < 348, bow = f >= 356 && f < 372;
      judge({ R: f > 330 ? 'point' : 'hang', expr: 'neutral' });
      lawyer({ R: f > 372 ? 'up' : 'hang', step: walking ? walk(f, 0.08) : 0, expr: 'grin', headTilt: q(bow ? 8 : 0, 1) }, [lx, DECK, -3.4]);
      rats(f > 372 ? 'grin' : 'sad', (i) => ({ L: f > 372 ? 'up' : 'hang', R: f > 372 ? 'up' : 'hang', bob: f > 372 ? jump(f, i) : 0 })); crowd(); break; }
    case 'argue': { judge(); lawyer({ L: 'up', R: 'wave', wv: f * 0.25, expr: 'stern', headTilt: q(3 * Math.sin(f * 0.2), 1) }); break; }
    case 'notw': { judge({ expr: 'neutral' }); lawyer({ R: 'point', L: 'hip', expr: 'stern' }); rats('sad', (i) => ({ expr: 'sad', L: 'cheek', bob: q(0.006 * Math.sin(f * 0.5 + i), 3) }));
      if (f >= 515) { const k = popAt(f, 515, 9); out.push(FXC('qm' + k, (p) => T.fxLabel(p, ['?'], { w: 220, h: 220, rot: 6, bg: '#f6ecd2' }), [3.0, yAt(3.0, 500, 0.7), -2.0], 0.7 * k, { order: 8 })); } break; }
    case 'danger': {
      const rx = lerp(-2.4, 2.4, ramp(f, 548, 612));
      C('rat', { expr: f > 585 ? 'shock' : 'sad', L: 'hang', R: 'hang', bob: q(0.012 * Math.abs(Math.sin(f * 0.5)), 3), headTilt: q(8 * Math.sin(f * 0.25), 1) }, [VX + rx, DECK, 1.2], 81, { s: 0.6 });
      if (f >= 585) { const k = popAt(f, 585, 9); out.push(FXC('ex' + k, (p) => T.fxLabel(p, ['!'], { w: 200, h: 220, rot: -6, bg: '#d42f2f', fg: '#ffffff' }), [VX + rx, yAt(2.0, 500, 0.6), 1.2], 0.6 * k, { order: 8 })); } break; }
    case 'cats': {
      [[-2.5, 1.8, -3.6], [2.5, 1.8, -3.6], [0, 0.02, -2.4]].forEach(([x, y, z], i) => C('cat', { expr: 'stern', facing: 0, headTilt: q(5 * Math.sin(f * 0.1 + i * 2), 1) }, [VX + x, y, z], 91 + i, { s: 0.6 }));
      [[-1.3, 1.4], [1.5, 1.9]].forEach(([x, z], i) => C('cat', { expr: 'stern' }, [VX + x, DECK, z], 95 + i, { s: 0.6 }));
      C('rat', { expr: 'shock', L: 'hang', R: 'hang', headTilt: q(10 * Math.sin(f * 0.5), 1) }, [VX, DECK, 2.8], 99, { s: 0.6 }); break; }
    case 'more': { judge(); lawyer({ R: 'point', expr: 'grin' }, [-1.6, DECK, -3.4]);
      const pop = popAt(f, 700, 12); out.push(FXC('cal2' + pop, (p) => T.fxCalendar(p, { mes: PT ? 'PRAZO' : 'DEADLINE', ano: '+1', pop }), [-0.2, yAt(2.1, 520, 0.8), -3.0], 0.8)); break; }
    case 'accept': { const t = q(Math.min(1, (f - 749) / 3), 2);
      judge({ expr: f > 744 ? 'smile' : 'neutral', headTilt: q(f > 744 ? 6 * Math.sin((f - 744) * 0.4) * Math.exp(-(f - 744) * 0.1) : 0, 1), R: f > 744 ? 'lift' : 'hang' });
      if (f >= 746 && f < 765) out.push(FXC('gv' + t, (p) => T.fxGavel(p, t), [-0.9, yAt(1.55, 790, 1.0), -6.4], 1.0, { order: 7 })); break; }
    case 'delay': {
      judge({ expr: 'snore', R: 'hang' }); lawyer({ L: 'hip', R: 'hip', expr: 'neutral' });
      rats('sad', (i) => ({ expr: f > 790 ? 'sad' : 'sad', blink: 1, headTilt: q(6 * Math.sin(f * 0.1 + i), 1) })); crowd();
      const n = 1 + Math.floor((f - 773) / 25);
      out.push(FXC('cal3' + n, (p) => T.fxCalendar(p, { mes: PT ? 'DIA' : 'DAY', ano: String(n), pop: 1 }), [-0.6, yAt(2.8, 520, 1.1), -0.5], 1.1));
      for (const a of [793, 823, 847]) if (f >= a && f < a + 22) { const t = q(ramp(f, a, a + 7), 2); out.push(FXC('stp' + a + t, (p) => T.fxStamp(p, t, PT ? 'ADIADO' : 'POSTPONED'), [1.2, yAt(2.6, 500, 1.1), -0.2], 1.1, { order: 8 })); }
      break; }
    case 'famous': {
      judge({ expr: 'smile', L: 'up', R: 'up' }); lawyer({ L: 'up', R: 'thumb', expr: 'grin', bob: jump(f, 1) }, [0.8, DECK, -1.4]);
      [-0.4, 0.2, 1.4, 2.0].forEach((x, i) => C('rat', { expr: 'grin', L: 'up', R: 'up', bob: jump(f, i + 3) }, [x + (x < 0.8 ? -0.6 : 0.6), DECK, -0.6 + (i % 2) * 0.6], 110 + i, { s: 0.55 }));
      [['citD', -2.6], ['civB', -3.4], ['citF', 3.2], ['workA', 4.0]].forEach(([w, x], i) => A(w, { L: 'up', R: 'up', expr: 'laugh', facing: x < 0 ? 1 : -1, bob: jump(f, i) }, [x, DECK, 0.2], 120 + i, { s: 0.85 }));
      if (f >= 945) { const k = popAt(f, 945, 10); out.push(FXC('fam' + k, (p) => T.fxLabel(p, [PT ? 'FAMOSO!' : 'FAMOUS!'], { w: 560, h: 210, rot: -4, bg: '#f2c14e', fg: '#241726' }), [0.6, yAt(3.6, 500, 1.1), -1.0], 1.1 * k, { order: 8 })); } break; }
  }
  return out;
};
export const fxAt = (f, T) => [];
