// "O Semáforo Que Explodiu" — Versão 1, tempo ESTIMADO (sem voz ainda). 30 fps, 1100 quadros.
import { M, idle, blinkAt, q, camFromKeys, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1100, DECK = 0.05;
const PT = true;
export const SHOTS = [
  { id: 'hook', a: 0, b: 83, light: 'day' }, { id: 'jam', a: 84, b: 118, light: 'day' }, { id: 'carro', a: 119, b: 150, light: 'day' }, { id: 'jamc', a: 151, b: 210, light: 'day' }, { id: 'parl', a: 211, b: 325, light: 'day' },
  { id: 'eng', a: 326, b: 420, light: 'day' }, { id: 'idea', a: 421, b: 511, light: 'day' }, { id: 'dday', a: 512, b: 598, light: 'day' },
  { id: 'dnight', a: 599, b: 684, light: 'day' }, { id: 'guard', a: 685, b: 790, light: 'day' }, { id: 'weeks', a: 791, b: 850, light: 'day' },
  { id: 'leak', a: 851, b: 935, light: 'day' }, { id: 'boom', a: 936, b: 1020, light: 'day' }, { id: 'end', a: 1021, b: 1099, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b + 1) || SHOTS[SHOTS.length - 1];
export const smooth = M.smooth;
const BASE = { waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
export const LIGHTS = {
  day: { ...BASE, az: 140, el: 42, sky: '#b9c8da', ground: '#8a8478', hemi: 1.2, sun: '#fff1dc', sunI: 1.9, fog: '#d6dde4', fogNear: 40, fogFar: 380, skyTop: '#8fa6c0', skyHor: '#d6dde4', sat: 1.06, vig: 0.24, shadowExt: 26 },
  dusk: { ...BASE, az: 30, el: 11, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ff9a5c', sunI: 2.4, fog: '#e0a07a', fogNear: 30, fogFar: 300, skyTop: '#4a4a90', skyHor: '#ff9a5c', sat: 1.15, gain: '#fff0e0', vig: 0.3, shadowExt: 26 },
  night: { ...BASE, az: 200, el: 28, sky: '#5a68b8', ground: '#2a2a44', hemi: 0.75, sun: '#8c9cff', sunI: 1.0, fog: '#1c2248', fogNear: 20, fogFar: 160, skyTop: '#0c1030', skyHor: '#2a3470', sat: 1.12, vig: 0.4, shadowExt: 26 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const P = (x, y, z) => [x, y, z];
const CAMS = {
  hook: [{ f: 0, pos: P(0.2, 4.6, 3.6), look: P(0.6, 5.3, -2.2), fov: 38 }, { f: 83, pos: P(0.6, 4.2, 6.4), look: P(0.8, 5.0, -2.2), fov: 44 }],
  jam: [{ f: 84, pos: P(-1.0, 2.6, 12), look: P(-1.2, 1.6, -10), fov: 52 }, { f: 118, pos: P(-0.6, 2.2, 9.6), look: P(-1.0, 1.6, -10), fov: 52 }],
  carro: [{ f: 119, pos: P(-3.6, 1.35, 1.2), look: P(-0.3, 0.75, -4.6), fov: 40 }, { f: 150, pos: P(-2.4, 1.15, 1.6), look: P(-0.1, 0.75, -4.4), fov: 38 }],
  jamc: [{ f: 151, pos: P(1.2, 1.5, 7.2), look: P(2.9, 1.55, 3.4), fov: 32 }, { f: 210, pos: P(1.6, 1.5, 6.4), look: P(2.9, 1.55, 3.4), fov: 28 }],
  parl: [{ f: 211, pos: P(-1.5, 1.8, 8), look: P(-1.5, 2.6, -40), fov: 50 }, { f: 325, pos: P(-2.6, 2.0, 5), look: P(-2.6, 3.2, -40), fov: 46 }],
  eng: [{ f: 326, pos: P(0, 1.7, 3.2), look: P(0, 1.5, -1), fov: 40 }, { f: 420, pos: P(0.1, 1.7, 2.6), look: P(0, 1.55, -1), fov: 36 }],
  idea: [{ f: 421, pos: P(0, 1.9, 4.6), look: P(0, 1.7, -1), fov: 46 }, { f: 511, pos: P(0.2, 1.9, 3.6), look: P(0, 1.7, -1), fov: 44 }],
  dday: [{ f: 512, pos: P(1.0, 2.6, 8.4), look: P(1.2, 3.6, -2.2), fov: 50 }, { f: 598, pos: P(1.2, 2.8, 7.0), look: P(1.2, 3.8, -2.2), fov: 46 }],
  dnight: [{ f: 599, pos: P(0.6, 3.8, 6.4), look: P(0.9, 4.8, -2.2), fov: 44 }, { f: 684, pos: P(0.8, 4.0, 5.0), look: P(0.9, 5.0, -2.2), fov: 38 }],
  guard: [{ f: 685, pos: P(0.4, 1.8, 4.4), look: P(1.4, 1.6, -1.2), fov: 42 }, { f: 790, pos: P(0.6, 1.7, 3.6), look: P(1.5, 1.6, -1.2), fov: 38 }],
  weeks: [{ f: 791, pos: P(0, 2.6, 8), look: P(0.6, 2.2, -4), fov: 50 }, { f: 850, pos: P(0, 2.4, 6.6), look: P(0.6, 2.2, -4), fov: 48 }],
  leak: [{ f: 851, pos: P(1.2, 2.4, 6.2), look: P(1.4, 3.6, -1.8), fov: 48 }, { f: 935, pos: P(1.0, 3.4, 5.4), look: P(1.0, 4.8, -2.0), fov: 42 }],
  boom: [{ f: 936, pos: P(1.0, 3.2, 6.0), look: P(1.0, 4.6, -2.0), fov: 46 }, { f: 1020, pos: P(0.8, 2.4, 7.0), look: P(1.4, 3.2, -2.0), fov: 50 }],
  end: [{ f: 1021, pos: P(0.8, 2.2, 5.6), look: P(1.4, 2.6, -1.6), fov: 48 }, { f: 1099, pos: P(0.5, 2.8, 8.4), look: P(1.6, 3.2, -1.8), fov: 54 }],
};
const BOOM = 944;
const KICKS = [{ f: BOOM, a: 0.14 }, { f: 40, a: 0.1 }];
export const camAt = (f) => { const S = shotAt(f), K = CAMS[S.id]; const c = camFromKeys(K, f, { creep: 0.0006, kicks: KICKS.filter((k) => k.f >= S.a && k.f <= S.b) });
  c.flash = f >= BOOM && f < BOOM + 8 ? 1 - (f - BOOM) / 8 : (f >= 40 && f < 46 ? 1 - (f - 40) / 6 : 0); return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DOF = { hook: [P(0.6, 5.3, -2.2), 8], jam: [P(-1, 1.6, -8), 2], jamc: [P(2.9, 1.55, 3.4), 5], carro: [P(0, 0.8, -2.8), 3], parl: [P(-2, 2, -12), 1], eng: [P(0, 1.5, -1), 8], idea: [P(0, 1.7, -1), 5], dday: [P(1.2, 3.6, -2.2), 4], dnight: [P(0.9, 4.8, -2.2), 6], guard: [P(1.4, 1.6, -1.2), 6], weeks: [P(0.6, 2.2, -4), 2], leak: [P(1.2, 4.2, -2), 6], boom: [P(1.0, 4.6, -2), 4], end: [P(1.4, 1.8, -1.6), 3] };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = DOF[S.id]; return { focus: dist(C.pos, d[0]), cinf: d[1], near: 1 }; };

// estado do semáforo por quadro
const semAt = (f) => {
  const s = shotAt(f).id; let arm = 0, lamp = 0, red = 0, boom = 0;
  if (s === 'hook') { lamp = 1; red = f % 40 < 20 ? 1 : 0; boom = f >= 40 ? 1 : 0; }
  if (s === 'dday') arm = M.smooth(ramp(f, 520, 540)) * (f < 565 ? 1 : 1 - M.smooth(ramp(f, 565, 585)));
  if (s === 'dnight') { lamp = 1; red = Math.floor((f - 599) / 28) % 2 === 0 ? 1 : 0; }
  if (s === 'guard') { lamp = 1; const k = Math.floor((f - 685) / 35) % 2; arm = k ? 0.85 : 0.1; red = k ? 1 : 0; }
  if (s === 'weeks') arm = 0.1;
  if (s === 'leak') { lamp = 1; red = 0; }
  if (s === 'boom') { lamp = f < BOOM ? 1 : 0; boom = f >= BOOM ? 1 : 0; }
  if (s === 'end') boom = 1;
  return { arm, lamp, red, boom, gas: shotAt(f).id === 'leak' && f > 880 };
};
export const worldAt = (f) => ({ sem: semAt(f) });

const actor = (T, f, who, o, pos, seed, ex = {}) => {
  const id = idle(f, seed), oo = { seed: 3 + (seed % 5), bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), blink: blinkAt(f, seed), ...o };
  return { key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], ...ex };
};
const FXC = (key, draw, pos, s = 1, ex = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...ex });
const popAt = (f, a, d = 9) => q(Math.max(0.01, M.back(ramp(f, a, a + d))), 2);
const walk = (f, k = 0.05, ph = 0) => q(((f * k + ph) % 1), 2);
const yAt = (yc, py, s) => yc - (975 - py) * 0.00225 * s;
const crowd = (A, f, spec) => spec.forEach(([w, x, z, fc], i) => A(w, { L: 'hang', R: 'hang', expr: 'neutral', facing: fc }, [x, DECK, z], 40 + i, { s: 0.9 }));

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], A = (...a) => out.push(actor(T, f, ...a));
  const guard = (o = {}, pos = [1.2, DECK, -1.4]) => A('guarda', { L: 'hang', R: 'hang', expr: 'neutral', facing: 1, ...o }, pos, 21, { s: 0.95 });
  switch (S.id) {
    case 'hook': break;
    case 'jam': {
      crowd(A, f, [['citD', 2.6, 3.4, -1], ['civB', 3.5, 3.0, -1], ['citF', 4.3, 3.6, -1], ['workA', 3.0, 2.4, -1]]);
      if (f >= 130) { const k = popAt(f, 130, 9); out.push(FXC('q1' + k, (p) => T.fxQ(p, k), [-2.6, yAt(2.9, 500, 0.7), 3.0], 0.7 * k, { order: 8 })); const k2 = popAt(f, 150, 9); out.push(FXC('q2' + k2, (p) => T.fxQ(p, k2), [2.6, yAt(2.9, 500, 0.7), 3.2], 0.7 * k2, { order: 8 })); }
      break; }
    case 'jamc': {
      const k = popAt(f, 160, 9);
      A('citD', { L: 'hang', R: 'hip', expr: f > 185 ? 'stern' : 'nervous', facing: 0, headTilt: q(4 * Math.sin(f * 0.2), 1) }, [2.9, DECK, 3.4], 40, { s: 1.0 });
      A('workA', { L: 'up', R: 'hip', expr: 'stern', facing: 0, bob: q(0.02 * Math.sin(f * 0.5), 3) }, [3.9, DECK, 3.0], 41, { s: 0.95 });
      out.push(FXC('q3' + k, (p) => T.fxQ(p, k), [2.9, yAt(2.7, 500, 0.7), 3.4], 0.7 * k, { order: 8 })); break; }
    case 'parl': { crowd(A, f, [['citD', -2.2, 3.4, 1], ['zela', -3.4, 2.6, 1], ['citF', 1.0, 3.8, -1]]); break; }
    case 'eng': {
      A('pol2', { L: 'hang', R: 'temple', swirl: f * 0.2, expr: 'neutral', facing: 0, headTilt: q(4 * Math.sin(f * 0.1), 1) }, [0, DECK, -1], 31, { s: 1.0 });
      if (f >= 340) { const k = popAt(f, 340, 9); out.push(FXC('lbl' + k, (p) => T.fxLabel(p, [PT ? 'SINAL' : 'SIGNAL'], { w: 520, h: 190, rot: -4, bg: '#f6ecd2', fg: '#241726' }), [0.6, yAt(2.9, 500, 0.9), -0.8], 0.9 * k, { order: 8 })); }
      break; }
    case 'idea': {
      A('pol2', { L: 'hang', R: f > 440 ? 'up' : 'temple', swirl: f * 0.2, expr: f > 440 ? 'smile' : 'neutral', facing: 0, bob: q(f > 440 ? Math.abs(Math.sin(f * 0.33)) * 0.1 : 0, 2) }, [0, DECK, -1], 31, { s: 1.0 });
      if (f >= 428) { const k = popAt(f, 428, 10); out.push(FXC('bulb' + k, (p) => T.fxBulb(p, k), [0, yAt(2.8, 430, 0.9), -0.9], 0.9 * k, { order: 8 })); }
      break; }
    case 'dday': {
      const cx = lerp(-3.6, 3.6, ramp(f, 560, 598));
      guard({ R: 'reach', lift: q(SEMLIFT(f), 2) }, [1.0, DECK, -1.4]);
      A('citD', { L: 'hang', R: 'hang', expr: 'neutral', facing: 1, step: walk(f, 0.07) }, [cx, DECK, 0.8], 41, { s: 0.9 });
      A('civB', { L: 'hang', R: 'hang', expr: 'neutral', facing: 1, step: walk(f, 0.07, .3) }, [cx - 0.9, DECK, 1.0], 42, { s: 0.9 });
      const k = popAt(f, 520, 10); out.push(FXC('ld' + k, (p) => T.fxLabel(p, [PT ? 'DE DIA' : 'DAY'], { w: 470, h: 170, rot: -3, bg: '#f2c14e', fg: '#241726' }), [-0.9, yAt(5.0, 500, 0.85), -1.5], 0.85 * k, { order: 8 })); break; }
    case 'dnight': {
      guard({ R: 'reach', lift: q(SEMLIFT(f), 2) }, [1.0, DECK, -1.4]);
      const k = popAt(f, 604, 10); out.push(FXC('ln' + k, (p) => T.fxLabel(p, [PT ? 'LUZES' : 'LIGHTS'], { w: 520, h: 170, rot: 3, bg: '#d42f2f', fg: '#ffffff' }), [-0.4, yAt(5.2, 500, 0.85), -1.5], 0.85 * k, { order: 8 })); break; }
    case 'guard': { const k = Math.floor((f - 685) / 35) % 2; const ph = ((f - 685) % 35) / 35;
      guard({ R: 'reach', lift: q(k ? ph : 1 - ph, 2), expr: 'neutral', headTilt: q(3 * Math.sin(f * 0.1), 1) }, [1.0, DECK, -1.4]); break; }
    case 'weeks': { const n = 1 + Math.floor((f - 791) / 3), pop = popAt(f, 791, 10);
      out.push(FXC('wk' + n + pop, (p) => T.fxCalendar(p, { mes: PT ? 'DIA' : 'DAY', ano: String(n), pop }), [-0.6, yAt(2.8, 520, 1.1), -1.0], 1.1));
      guard({ expr: 'neutral' }, [1.2, DECK, -1.4]); break; }
    case 'leak': {
      guard({ expr: f > 880 ? 'shock' : 'neutral', L: 'hang', R: f > 880 ? 'up' : 'hang', facing: 0, headTilt: q(f > 880 ? -8 : 0, 1) }, [1.2, DECK, -1.4]);
      const k = ((f - 851) % 30) / 30; out.push(FXC('gas' + q(k, 2), (p) => T.fxDust(p, k, 'rgba(150,230,150,0.5)'), [0.9 + 0.15 * Math.sin(f * .3), 5.2 + k * 0.7, -2.0], 0.55 + k * 0.4, { order: 6, shadow: false }));
      if (f >= 890) { const q2 = popAt(f, 890, 9); out.push(FXC('qq' + q2, (p) => T.fxQ(p, q2), [1.2, yAt(2.5, 500, 0.7), -1.4], 0.7 * q2, { order: 8 })); } break; }
    case 'boom': {
      const t = f - BOOM;
      if (t < 0) { guard({ expr: 'shock', R: 'up', facing: 0 }, [1.2, DECK, -1.4]); }
      else { const e = Math.min(1, t / 22); guard({ expr: 'shock', L: 'up', R: 'up', facing: 0 }, [1.2 - 1.2 * e * 1.0, DECK + Math.sin(e * Math.PI) * 0.9, -1.4 + 0.2 * e], 21, { s: 0.95, roll: 1.1 * e * Math.PI / 2 * 0.8 }); }
      if (t >= 0 && t < 26) { const bt = Math.min(1, t / 16); out.push(FXC('bm' + q(bt, 2), (p) => T.fxBurst(p, bt, '#ffd84a', 12, 50, 260), [0.9, yAt(5.3, 250, 3.0), -1.7], 3.0, { order: 7 })); }
      if (t >= 6) { const k = Math.min(1, (t - 6) / 60); out.push(FXC('pf' + q(k, 2), (p) => T.fxPuff(p, k), [0.9, yAt(5.6, 180, 2.4), -1.8], 2.4, { order: 6 })); }
      break; }
    case 'end': {
      const st = ((f - 1021) / 70) % 1;
      A('guarda', { L: 'hang', R: 'thumb', expr: 'shock', facing: 0, headTilt: q(5 * Math.sin(f * 0.15), 1) }, [0.8, DECK, -1.2], 21, { s: 0.95 });
      out.push(FXC('st' + q(st, 2), (p) => T.fxStars(p, st), [0.8, yAt(2.2, 110, 1.1), -1.2], 1.1, { order: 7 }));
      const k = Math.min(1, (f - 1021) / 50); out.push(FXC('sm' + q(k, 2), (p) => T.fxPuff(p, k), [0.9, yAt(5.4, 180, 2.0), -1.8], 2.0, { order: 6 }));
      break; }
  }
  return out;
};
function SEMLIFT(f) { const s = shotAt(f).id; if (s === 'dday') return M.smooth(ramp(f, 520, 540)) * (f < 565 ? 1 : 1 - M.smooth(ramp(f, 565, 585))); const k = Math.floor((f - 599) / 28) % 2; return k ? 0.9 : 0.1; }
export const fxAt = (f, T) => [];
