// Reação em escalada: o personagem olha e solta três expressões, cada uma mais forte; a terceira é a mais exagerada.
// Uso: const r = reacao(f - quadroDoAcontecimento, 'susto'); A('guarda', { expr: r.expr, L: r.L, R: r.R, facing: r.facing, headTilt: r.headTilt, blink: r.blink, bob: r.bob }, pos, seed, { s: r.escala })
export const REACOES = {
  susto: [['squint', 'hang'], ['nervous', 'cheek'], ['shock', 'up']],
  alegria: [['smile', 'hang'], ['grin', 'thumb'], ['laugh', 'up']],
  raiva: [['squint', 'hang'], ['stern', 'hip'], ['stubborn', 'point']],
  duvida: [['neutral', 'hang'], ['squint', 'temple'], ['shock', 'cheek']],
  dor: [['nervous', 'hang'], ['pained', 'belly'], ['dazed', 'up']],
  tristeza: [['triste', 'hang'], ['choro', 'cheek'], ['choro_alto', 'up']],
  amor: [['smile', 'hang'], ['emocionado', 'cheek'], ['apaixonado', 'up']],
  encanto: [['smile_closed', 'hang'], ['surpresa_boa', 'cheek'], ['encantado', 'up']],
  medo: [['nervous', 'hang'], ['medo', 'cheek'], ['pavor', 'up']],
  furia: [['triste', 'hang'], ['stubborn', 'hip'], ['furioso', 'point']],
  risada: [['smile', 'hang'], ['laugh', 'belly'], ['gargalhada', 'up']],
  nojo: [['squint', 'hang'], ['nojo', 'cheek'], ['enjoado', 'belly']],
  vergonha: [['nervous', 'hang'], ['smile_closed', 'temple'], ['vergonha', 'cheek']],
  sono: [['stubborn', 'hang'], ['sono', 'cheek'], ['bocejo', 'up']],
  confusao: [['squint', 'hang'], ['pensativo', 'temple'], ['confuso', 'up']],
  orgulho: [['determinado', 'hang'], ['orgulhoso', 'hip'], ['piscadela', 'thumb']],
  deboche: [['neutral', 'hang'], ['debochado', 'hip'], ['gargalhada', 'point']],
};
const OLHAR = 8, PASSO = 12; // quadros (30 por segundo)
export const DURACAO = OLHAR + PASSO * 3 + 12;
/** t = quadros desde o acontecimento; lado = para onde ele olha (-1 esquerda, 1 direita) */
export function reacao(t, tipo = 'susto', lado = 1) {
  const passos = REACOES[tipo] || REACOES.susto;
  const base = { expr: 'neutral', L: 'hang', R: 'hang', facing: 0, headTilt: 0, blink: 0, bob: 0, escala: 1, fase: 0 };
  if (t < 0) return base;
  if (t < OLHAR) return { ...base, facing: t < 3 ? 0 : lado, blink: t >= 2 && t < 5 ? 1 : 0, headTilt: Math.min(1, t / 6) * 5 * lado };
  const fase = Math.min(3, 1 + Math.floor((t - OLHAR) / PASSO)), dentro = t - OLHAR - (fase - 1) * PASSO;
  const [expr, braco] = passos[fase - 1], forca = [0.25, 0.55, 1.4][fase - 1];
  const estalo = Math.exp(-dentro / 4) * Math.sin(Math.min(dentro, 12) * 0.8); // antecipa, passa do ponto e assenta
  return { ...base, expr, fase, facing: lado,
    R: braco, L: fase === 3 && braco === 'up' ? 'up' : 'hang',
    headTilt: (fase === 2 ? -7 : fase === 3 ? 9 : 4) * lado + estalo * 6 * forca,
    bob: fase === 3 && dentro < 12 ? Math.sin(dentro / 12 * Math.PI) * 0.28 : Math.max(0, estalo) * 0.06 * forca,
    escala: 1 + estalo * 0.09 * forca + (fase === 3 ? 0.08 : 0) };
}
