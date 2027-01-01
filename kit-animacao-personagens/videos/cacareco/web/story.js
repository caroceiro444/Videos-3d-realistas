// "O Rinoceronte Que Ganhou Mais Votos Que Todo Mundo" (Cacareco, 1959) — timed to voice.mp3 (35.32 s, 30 fps, 1060 frames)
// Phrases (s): 0-2.10 "São Paulo elegeu um rinoceronte," | 2.35-3.49 "e não foi piada." | 3.87-5.64 "Mil novecentos e cinquenta e nove." |
// 6.10-8.69 "Os paulistanos estavam fartos dos políticos," | 8.97-10.39 "e um jornalista lançou a ideia:" | 10.76-12.11 "votem na Cacareco," |
// 12.30-13.85 "a rinoceronte do zoológico." | 14.29-15.36 "Ninguém levou a sério." | 16.02-16.89 "Até a apuração." | 17.23-18.58 "Cem mil votos." |
// 18.89-20.76 "Mais que qualquer candidato humano," | 20.99-22.63 "mais que o partido mais votado." | 22.99-25.67 "Era o voto de protesto mais famoso do Brasil." |
// 26.09-28.21 "Mas a Justiça Eleitoral anulou tudo," | 28.40-29.13 "porque, claro," | 29.37-30.85 "rinoceronte não toma posse." | 31.20-31.70 "E o melhor:" |
// 31.99-33.38 "dias antes da votação," | 33.60-35.11 "ela já tinha voltado pro Rio."
import { M, idle, blinkAt, q, camFromKeys, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1060, DECK = 0.05;
export const ZX = 62, HX = -100, RX = 400;
export const SHOTS = [
  { id: 'hookA', a: 0, b: 69, light: 'day' }, { id: 'hookB', a: 70, b: 115, light: 'day' },
  { id: 'year', a: 116, b: 181, light: 'day' },
  { id: 'fedA', a: 182, b: 231, light: 'grey' }, { id: 'fedB', a: 232, b: 268, light: 'grey' },
  { id: 'journ', a: 269, b: 321, light: 'day' }, { id: 'posters', a: 322, b: 367, light: 'day' },
  { id: 'zoo', a: 368, b: 427, light: 'day' }, { id: 'nobody', a: 428, b: 479, light: 'day' },
  { id: 'count', a: 480, b: 515, light: 'hall' }, { id: 'hundred', a: 516, b: 565, light: 'hall' },
  { id: 'humans', a: 566, b: 628, light: 'hall' }, { id: 'party', a: 629, b: 688, light: 'hall' },
  { id: 'protest', a: 689, b: 781, light: 'golden' },
  { id: 'stamp', a: 782, b: 850, light: 'hall' }, { id: 'claro', a: 851, b: 880, light: 'hall' },
  { id: 'posse', a: 881, b: 935, light: 'day' }, { id: 'loading', a: 936, b: 1007, light: 'day' }, { id: 'rio', a: 1008, b: 1059, light: 'sunny' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const smooth = M.smooth;

// ---------- lights ----------
const BASE = { waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff' };
export const LIGHTS = {
  day: { ...BASE, az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 90, fogFar: 900, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 18 },
  sunny: { ...BASE, az: 200, el: 38, sky: '#bcd8f5', ground: '#8a8c62', hemi: 1.2, sun: '#fff0d0', sunI: 2.6, fog: '#d6e6f2', fogNear: 120, fogFar: 1000, skyTop: '#2f86e0', skyHor: '#d2e6f6', sat: 1.18, vig: 0.18, shadowExt: 26 },
  golden: { ...BASE, az: 20, el: 14, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 70, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 26 },
  grey: { ...BASE, az: 110, el: 40, sky: '#b8bfcb', ground: '#7a7466', hemi: 1.25, sun: '#e8e6e0', sunI: 1.1, fog: '#c5ccd6', fogNear: 60, fogFar: 700, skyTop: '#8e98a8', skyHor: '#c9cfd8', sat: 0.78, vig: 0.32, shadowExt: 18 },
  hall: { ...BASE, az: 200, el: 55, sky: '#f1e6cf', ground: '#8a7d68', hemi: 1.45, sun: '#ffe9c4', sunI: 0.7, fog: '#e8dcc0', fogNear: 80, fogFar: 600, skyTop: '#e8dcc0', skyHor: '#e8dcc0', sat: 1.05, vig: 0.3, shadowExt: 28 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const P3 = (x, y, z) => [x, y, z];
const CAMS = {
  hookA: [{ f: 0, pos: [ZX + 3.2, 1.45, 8.4], look: [ZX + 0.2, 1.2, -1], fov: 38 }, { f: 69, pos: [ZX + 2.4, 1.5, 8.6], look: [ZX + 0.3, 1.25, -1], fov: 36 }],
  hookB: [{ f: 70, pos: [ZX + 2.4, 1.6, 8.6], look: [ZX + 0.3, 1.25, -1], fov: 36 }, { f: 86, pos: [ZX + 3.4, 3.5, 8.8], look: [ZX + 0.5, 1.3, -1], fov: 38 }, { f: 115, pos: [ZX + 9, 3.6, 27], look: [ZX + 1.5, 1.6, 0], fov: 46, ease: 'smooth' }],
  year: [{ f: 116, pos: [-1, 1.7, 8], look: [2, 2.3, 21], fov: 50 }, { f: 181, pos: [0.6, 1.9, 11.5], look: [2, 2.5, 21], fov: 44 }],
  fedA: [{ f: 182, pos: [0.3, 1.05, 8.5], look: [0, 1.6, -2], fov: 44 }, { f: 231, pos: [0.1, 1.1, 6.6], look: [0, 1.7, -2], fov: 40 }],
  fedB: [{ f: 232, pos: [0, 3.6, -5.5], look: [0, 3.0, -17.4], fov: 42 }, { f: 268, pos: [0.2, 3.4, -8], look: [0, 3.0, -17.4], fov: 38 }],
  journ: [{ f: 269, pos: [-12.8, 1.7, 9.6], look: [-14, 1.8, 4], fov: 34 }, { f: 321, pos: [-13.6, 1.65, 8.6], look: [-14, 1.8, 4], fov: 28 }],
  posters: [{ f: 322, pos: [-24, 1.7, 9.5], look: [-24, 1.9, -3.6], fov: 36 }, { f: 367, pos: [-24.2, 1.8, 8.2], look: [-24, 1.9, -3.6], fov: 32 }],
  zoo: [{ f: 368, pos: [ZX + 3, 3.5, 17], look: [ZX + 0.6, 0.9, -1], fov: 38 }, { f: 427, pos: [ZX + 3.3, 3.3, 11.8], look: [ZX + 0.8, 0.9, -1], fov: 34 }],
  nobody: [{ f: 428, pos: [-23, 1.8, 9.8], look: [-24, 2.0, -2], fov: 38 }, { f: 479, pos: [-25.2, 1.8, 9.2], look: [-24, 2.0, -2], fov: 34 }],
  count: [{ f: 480, pos: [HX + 1.8, 1.8, 4.5], look: [HX - 0.5, 1.5, -4.4], fov: 40 }, { f: 515, pos: [HX - 0.3, 1.8, -0.2], look: [HX - 1.2, 1.7, -4.2], fov: 24, ease: 'smooth' }],
  hundred: [{ f: 516, pos: [HX + 3.6, 2.0, 5.5], look: [HX + 3.2, 4.6, -9], fov: 56 }, { f: 565, pos: [HX + 2.6, 2.4, 9.5], look: [HX + 2.4, 6.0, -9], fov: 58 }],
  humans: [{ f: 566, pos: [HX - 0.8, 2.6, 15], look: [HX - 0.8, 4.2, -9], fov: 58 }, { f: 628, pos: [HX - 0.8, 2.4, 16.5], look: [HX - 0.8, 4.2, -9], fov: 58 }],
  party: [{ f: 629, pos: [HX + 1.4, 2.6, 12], look: [HX + 1, 4, -9], fov: 52 }, { f: 688, pos: [HX - 0.5, 3.6, 14.5], look: [HX + 0.2, 4.6, -9], fov: 54 }],
  protest: [{ f: 689, pos: [0, 1.2, 10], look: [0, 2.2, -1], fov: 46 }, { f: 781, pos: [0, 5.5, 16], look: [0, 1.8, -2], fov: 52 }],
  stamp: [{ f: 782, pos: [HX - 15.2, 2.4, 11], look: [HX - 16.9, 2.0, 3], fov: 36 }, { f: 850, pos: [HX - 16, 2.3, 9.6], look: [HX - 16.9, 2.0, 3], fov: 32 }],
  claro: [{ f: 851, pos: [HX - 16.2, 1.7, 7.4], look: [HX - 16.6, 1.7, 2.3], fov: 26 }, { f: 880, pos: [HX - 16.5, 1.7, 6.4], look: [HX - 16.6, 1.7, 2.3], fov: 22 }],
  posse: [{ f: 881, pos: [1.6, 1.5, -6.6], look: [0.3, 2.4, -19.2], fov: 42 }, { f: 935, pos: [1.0, 1.6, -9.0], look: [0.3, 2.4, -19], fov: 38 }],
  loading: [{ f: 936, pos: [ZX + 12, 2.6, 38], look: [ZX + 13, 1.8, 17], fov: 50 }, { f: 1007, pos: [ZX + 16, 2.5, 38], look: [ZX + 19, 1.8, 17], fov: 50 }],
  rio: [{ f: 1008, pos: [RX - 10.8, 2.4, 24], look: [RX - 11.6, 3.2, 0], fov: 50 }, { f: 1059, pos: [RX + 9.6, 2.2, 22], look: [RX + 8.8, 3.2, 0], fov: 50 }],
};
const KICKS = [548, 790, 806, 822, 838].map((f) => ({ f, a: 0.05 })).concat([{ f: 655, a: 0.03 }, { f: 889, a: 0.04 }, { f: 116, a: 0.02 }]);
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  const c = camFromKeys(K, f, { creep: 0.0006, kicks: KICKS.filter((k) => k.f >= S.a && k.f <= S.b) });
  c.flash = f >= 116 && f < 122 ? (1 - (f - 116) / 6) * 0.85 : f >= 548 && f < 552 ? 0.4 * (1 - (f - 548) / 4) : f >= 782 && f < 785 ? 0.3 * (1 - (f - 782) / 3) : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const DOF = {
  hookA: [[ZX + 1.2, 1.25, -1], 10], hookB: [[ZX + 1.2, 1.2, -1], 5], year: [[1.8, 2.3, 20], 5], fedA: [[0, 1.6, -2], 9], fedB: [[0, 3, -17.2], 7],
  journ: [[-14, 1.8, 3.2], 11], posters: [[-24, 1.9, -3.6], 7], zoo: [[ZX + 1, 1.2, 0], 8], nobody: [[-24, 1.9, -1.6], 7], count: [[HX - 1.2, 1.7, -4.5], 10],
  hundred: [[HX + 4, 4, -9], 4], humans: [[HX + 1, 4, -9], 2], party: [[HX + 1, 4, -9], 2], protest: [[0, 1.8, -3], 3], stamp: [[HX - 17, 1.8, 3.4], 10],
  claro: [[HX - 17, 2.1, 2.2], 11], posse: [[0, 2.2, -17], 7], loading: [[ZX + 13, 1.6, 17], 2], rio: [[RX + 4, 2, 2], 2],
};
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = DOF[S.id] || [C.look, 0]; return { focus: dist(C.pos, d[0]), cinf: d[1], near: 1 }; };

// ---------- world state ----------
const easeO = M.easeOut;
const slams = [790, 806, 822, 838];
const stampAt = (f) => { let st = 0.8; for (const t of slams) { if (f >= t - 6 && f < t) st = lerp(0.8, 0, M.easeIn((f - (t - 6)) / 6)); else if (f >= t && f < t + 3) st = 0; else if (f >= t + 3 && f < t + 12) st = lerp(0, 0.8, easeO((f - t - 3) / 9)); } return st; };
export const truckAt = (f) => {
  if (f < 936) return null;
  if (f < 1008) { const d = Math.max(0, f - 985); return { x: ZX + 12.5 + 0.012 * d * d, z: 17, ry: 0 }; }
  return { x: RX - 12 + 0.4 * (f - 1008), z: 2.0, ry: 0 };
};
export const worldAt = (f) => {
  const bars = { r: easeO(ramp(f, 516, 548)), h: easeO(ramp(f, 568, 592)), p: easeO(ramp(f, 631, 657)) };
  const tally = f < 516 ? 0 : f >= 548 ? 100000 : Math.round(easeO(ramp(f, 516, 548)) * 40) * 2500;
  return { bars, tally, stamp: stampAt(f), truck: truckAt(f) };
};

// ---------- actors (2D cards) ----------
const actor = (T, f, who, o, pos, seed, ex = {}) => {
  const id = idle(f, seed), oo = { seed: 3 + (seed % 5), bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), blink: blinkAt(f, seed), ...o };
  return { key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], ...ex };
};
const rhino = (T, f, o, pos, s = 2.4, ex = {}) => {
  const oo = { jaw: q(0.5 + 0.5 * Math.sin(f * 0.55), 1), blink: blinkAt(f, 5), ear: Math.round(7 * Math.sin(f * 0.21)), bob: q(0.5 + 0.5 * Math.sin(f * 0.11), 1), hay: true, ...o };
  return { key: 'rh' + JSON.stringify(oo), draw: (p) => T.rhinoCard(p, oo), x: pos[0], y: pos[1], z: pos[2], s, ...ex };
};
const FXC = (key, draw, pos, s = 1, ex = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...ex });
const laughBob = (f, s) => q(Math.abs(Math.sin((f + s) * 0.55)) * 0.025, 3);
const jump = (f, s) => q(Math.abs(Math.sin((f + s * 7) * 0.33)) * 0.13, 2);

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], A = (...a) => out.push(actor(T, f, ...a));
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  switch (S.id) {
    case 'hookA': case 'hookB': {
      out.push(rhino(T, f, {}, [ZX, DECK, -1], 2.4));
      if (S.id === 'hookB') {
        A('zela', { L: 'hang', R: 'wave', wv: f * 0.3, expr: 'smile' }, [ZX - 4.5, DECK, 11], 21);
        A('citD', { R: 'point', expr: 'grin' }, [ZX - 0.4, DECK, 10.8], 22, { s: 0.62 }); A('citF', { L: 'point', expr: 'smile' }, [ZX + 1.3, DECK, 10.8], 23, { s: 0.62 });
      }
      break;
    }
    case 'year': {
      const t0 = f - 116, pop = M.back(ramp(f, 118, 136));
      out.push(FXC('cal' + q(pop, 2), (p) => T.fxCalendar(p, { pop: Math.max(0.01, pop) }), [1.8, 0.45, 20], 1.9));
      A('civA', { step: q(((f * 0.045) % 1), 2), facing: 1, expr: 'smile' }, [-3 + t0 * 0.03, DECK, 23.2], 31);
      A('citF', { step: q(((f * 0.045 + 0.4) % 1), 2), facing: -1, expr: 'neutral' }, [9 - t0 * 0.03, DECK, 23.6], 32);
      break;
    }
    case 'fedA': {
      const shake = f > 200 ? 8 * Math.sin((f - 200) * 0.5) : 0;
      A('citD', { L: 'cross', R: 'cross', expr: 'stubborn' }, [-1.4, DECK, -2], 41, { tint });
      A('citE', { L: 'cross', R: f > 196 ? 'up' : 'cross', expr: 'stern', headTilt: q(shake * 0.4, 1) }, [0, DECK, -2.3], 42, { tint });
      A('citG', { L: 'cross', R: 'cross', expr: 'stubborn' }, [1.4, DECK, -2], 43, { tint });
      break;
    }
    case 'fedB': {
      A('pol1', { L: 'belly', R: 'belly', expr: 'snore', blink: 1, headTilt: q(5 * Math.sin(f * 0.12), 1) }, [-1.35, 1.22, -17.1], 51, { s: 0.95 });
      A('pol2', { L: 'belly', R: 'belly', expr: 'laugh', bob: laughBob(f, 0), tilt: q(4 * Math.sin(f * 0.55), 1) }, [0, 1.22, -17.1], 52, { s: 0.95 });
      A('pol3', { L: 'hip', R: 'point', expr: 'grin', headTilt: q(3 * Math.sin(f * 0.3), 1) }, [1.35, 1.22, -17.1], 53, { s: 0.95 });
      break;
    }
    case 'journ': {
      const idea = f >= 294;
      A('jorn', { L: 'hang', R: idea ? 'up' : 'hang', expr: idea ? 'grin' : 'neutral', look: idea ? 0 : 0.3 }, [-14, DECK, 3.2], 61);
      if (idea) { const t = q(ramp(f, 294, 306), 2); out.push(FXC('bulb' + t, (p) => T.fxBulb(p, t), [-14, 2.45, 3.2], 0.5, { order: 6 })); }
      break;
    }
    case 'posters': case 'nobody': {
      if (S.id === 'posters') {
        const cols = [-25.2, -24, -22.8], rots = [-4, 3, -2, 5, -3, 2];
        for (let i = 0; i < 6; i++) { const t0 = 324 + i * 6; if (f < t0) continue; const pop = q(Math.max(0.01, M.back(ramp(f, t0, t0 + 8))), 2), x = cols[i % 3] + (i > 2 ? 0.25 : 0), yc = i < 3 ? 1.25 : 2.55;
          out.push(FXC('post' + i + pop, (p) => T.fxPoster(p, { rot: rots[i], pop, bg: i % 2 ? '#f4d35e' : '#9fd8c0' }), [x, yc - 0.94, -3.62], 0.88, { order: 3 })); }
      } else {
        out.push(FXC('bigpost', (p) => T.fxPoster(p, { rot: -2 }), [-24, 1.9 - 1.82, -3.62], 1.7, { order: 3 }));
        A('pol1', { L: 'belly', R: 'belly', expr: 'laugh', bob: laughBob(f, 0), tilt: q(4 * Math.sin(f * 0.5), 1), facing: 1 }, [-25.3, DECK, -1.6], 71);
        A('pol2', { L: 'belly', R: 'point', expr: 'laugh', bob: laughBob(f, 5), tilt: q(-4 * Math.sin(f * 0.55 + 1), 1), facing: -1 }, [-24, DECK, -1.3], 72);
        A('pol3', { L: 'temple', R: 'hang', expr: f > 455 ? 'grin' : 'smile', swirl: q((f * 0.35) % 6.283, 1) }, [-22.7, DECK, -1.6], 73);
      }
      break;
    }
    case 'zoo': {
      out.push(rhino(T, f, {}, [ZX, DECK, 0], 2.1));
      A('citD', { R: 'point', expr: 'grin' }, [ZX - 3.6, DECK, 10.7], 81, { s: 0.62 }); A('citF', { L: 'point', expr: 'smile' }, [ZX + 4.2, DECK, 10.7], 82, { s: 0.62 });
      break;
    }
    case 'count': {
      A('workA', { L: 'hang', R: 'up', expr: f > 500 ? 'neutral' : 'smile', look: 0.2 }, [HX - 1.2, DECK, -4.9], 91);
      A('workB', { L: 'hang', R: 'hang', expr: 'neutral', look: -0.2 }, [HX + 1.7, DECK, -4.9], 92);
      out.push(FXC('bal', (p) => T.fxBallot(p, { rot: -4 }), [HX - 0.7, 2.1 - 0.53, -4.3], 0.5, { order: 4 }));
      break;
    }
    case 'hundred': {
      const shock = f >= 545, jit = shock && f < 560 ? (f % 2 ? 0.01 : -0.01) : 0;
      A('workA', { L: shock ? 'cheek' : 'hang', R: shock ? 'cheek' : 'hang', expr: shock ? 'shock' : 'neutral', blink: shock ? 0 : undefined }, [HX + 2.2 + jit, DECK, -5.2], 93);
      A('workB', { L: shock ? 'cheek' : 'hang', R: shock ? 'cheek' : 'hang', expr: shock ? 'shock' : 'neutral', blink: shock ? 0 : undefined }, [HX + 4.7 - jit, DECK, -5.2], 94);
      break;
    }
    case 'humans': case 'party': {
      const W = worldAt(f), outf = ['pol1', 'pol2', 'pol3', 'civC', 'citG'], hs = [0.64, 0.5, 0.45, 0.4, 0.35];
      for (let i = 0; i < 5; i++) A(outf[i], { L: f > 600 ? 'cheek' : 'hang', R: f > 600 ? 'cheek' : 'hang', expr: f > 598 ? 'shock' : 'nervous', blink: f > 598 ? 0 : undefined }, [HX - 6.6 + i * 1.1, hs[i] * Math.max(0.001, W.bars.h) + 0.02, -8.55], 100 + i, { s: 0.5, blob: false });
      out.push(rhino(T, f, { sash: true, happy: true, hay: false }, [HX + 3.6, 6.4 + 0.03, -8.55], 0.62, { blob: false }));
      if (S.id === 'party') { const wb = 6.08 * Math.max(0.001, W.bars.p) + 0.02;
        A('pol1', { L: 'up', R: 'up', expr: f > 658 ? 'shock' : 'grin' }, [HX - 0.45, wb, -8.55], 106, { s: 0.5, blob: false }); A('pol2', { L: 'cheek', R: 'cheek', expr: f > 658 ? 'nervous' : 'grin' }, [HX + 0.25, wb, -8.55], 107, { s: 0.5, blob: false }); }
      break;
    }
    case 'protest': {
      const outf = ['civA', 'civB', 'civC', 'citD', 'citE', 'citF', 'citG', 'workA', 'workB', 'moto', 'civA', 'citE'];
      const pos = [[-8, -3], [-4, -3.2], [0, -3.4], [4, -3], [8, -3.2], [-6, -0.4], [-2, -0.6], [2, -0.3], [6, -0.5], [-4, 2.4], [0, 2.2], [4, 2.5]];
      pos.forEach(([x, z], i) => A(outf[i], { L: 'up', R: 'up', expr: i % 2 ? 'laugh' : 'grin', bob: jump(f, i), tilt: q(5 * Math.sin((f + i * 9) * 0.3), 1) }, [x, DECK, z], 110 + i, { tint }));
      [-6, -2, 2, 6].forEach((x, i) => out.push(FXC('sg' + i, (p) => T.fxPoster(p, { rot: (i % 2 ? 6 : -6), bg: i % 2 ? '#f4d35e' : '#9fd8c0' }), [x, 3.1 - 0.58, -0.6 + (i % 2) * 0.1], 0.55, { order: 4, shadow: false, blob: false })));
      break;
    }
    case 'stamp': case 'claro': {
      const up = stampAt(f) > 0.35;
      A('juiz', S.id === 'stamp' ? { L: 'hang', R: up ? 'up' : 'hip', expr: 'stern', look: -0.2 } : { L: 'hip', R: 'hip', expr: 'smile_closed', headTilt: q(5 * Math.sin((f - 851) * 0.12), 1), look: 0.4 }, [HX - 16.6, DECK, 2.3], 120, { s: 1.0 });
      if (S.id === 'stamp') slams.forEach((t, k) => { if (f < t) return; const tt = q(Math.min(1, (f - t) / 4), 2), pos = [[0, 0.1], [0.45, 0.35], [-0.4, 0.55], [0.1, 0.8]][k];
        out.push(FXC('nulo' + k + tt, (p) => T.fxNulo(p, tt), [HX - 17.4 + pos[0], 2.15 + pos[1] - 0.99 * 0.55 + 0.1, 4.1 + k * 0.02], 0.55, { order: 5 + k, roll: [-0.1, 0.12, -0.05, 0.1][k] })); });
      break;
    }
    case 'posse': {
      const sad = f > 897, shake = f > 900 && f < 926 ? 7 * Math.sin((f - 900) / 25 * Math.PI * 4) : 0;
      out.push(rhino(T, f, { sash: true, happy: !sad, hay: false, ear: sad ? -10 : undefined }, [0.9, 1.22, -17], 2.0, { flip: true }));
      A('guarda', { L: 'cross', R: 'cross', expr: 'stubborn', headTilt: q(shake, 1), look: 0.4 }, [-1.0, 1.22, -16.2], 130);
      break;
    }
    case 'loading': case 'rio': {
      const T_ = truckAt(f); if (!T_) break;
      const bed = [T_.x - 1.0, 1.1, T_.z];
      out.push(rhino(T, f, { happy: true, hay: S.id === 'loading', sash: false }, bed, 1.5, { blob: false }));
      if (S.id === 'loading') {
        A('zela', { L: 'hang', R: 'wave', wv: f * 0.35, expr: 'smile' }, [ZX + 8.8, DECK, 24], 140, { s: 1.0 });
        A('moto', { L: 'hip', R: 'hang', expr: 'grin' }, [ZX + 17.5, DECK, 24], 141, { s: 1.0 });
        const pop = q(Math.max(0.01, M.back(ramp(f, 940, 956))), 2);
        out.push(FXC('cal4' + pop, (p) => T.fxCalendar(p, { mes: (typeof location !== 'undefined' && (location.hash || '').includes('pt')) ? 'OUTUBRO' : 'OCTOBER', ano: '', big: '4', pop }), [ZX + 7.5, 0.3, 30], 1.0));
      }
      break;
    }
  }
  return out.map((a) => (a.tint === undefined && tint !== '#ffffff' ? { ...a, tint } : a));
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'fedB') { const t = q(((f - 232) / 50) % 1, 2); out.push(FXC('z' + t, (p) => T.fxZ(p, t), [-1.3, 1.22 + 1.0, -17.0], 0.7)); }
  if (S.id === 'hookA' || S.id === 'zoo') { /* gentle hay bits */ }
  if (S.id === 'hundred' && f >= 548 && f < 566) { const t = q((f - 548) / 14, 2); out.push(FXC('bur' + t, (p) => T.fxBurst(p, t, '#fff3b0', 12, 40, 260), [HX + 3.6, 6.2, -8.0], 2.2, { order: 7 })); }
  if (S.id === 'protest') for (let i = 0; i < 3; i++) { const k = q(((f - 689) * 0.01 + i * 0.33) % 1, 2); out.push(FXC('cf' + i + k, (p) => T.fxConfetti(p, k, i + 1), [-6 + i * 6, 1.2, 0.5 - i * 0.3], 3.2, { order: 6 })); }
  if (S.id === 'rio' && f >= 1030) { const t = q((f - 1030) / 22, 2), r = truckAt(f); out.push(FXC('hr' + t, (p) => T.fxHeart(p, t), [r.x - 0.6, 1.9, r.z + 0.2], 0.9, { order: 8 })); }
  return out;
};
