# Biblioteca do elenco (cartões 2D) — Shorts animados

Neste kit estão só as folhas de contato (`folhas/`); os PNGs soltos se geram com `videos/semaforo/gallery.mjs`.

Cada PNG é um cartão de 600x1000 com fundo transparente, solas dos pés em y=975. Folhas de contato em `folhas/`.

## Pastas
- `1_expressoes/` — 18 expressões do rosto (neutral, smile, smile_closed, grin, laugh, shock, stern, nervous, pained, dazed, relief, relief_open, whistle, lick, snore, stubborn, squint, dead). Subpasta com olhar de lado.
- `2_poses_bracos/` — 14 poses de braço, direita (R_) e esquerda (L_): hang, spear, point, up, wave, hip, belly, temple, lift, reach, cheek, shield, cross, thumb.
- `3_movimentos/` — ciclo de andar (8 quadros), pulo (6), inclinação da cabeça, piscar, acenar.
- `4_personagens_roupas/` — 41 personagens/roupas prontos.
- `5_animais/` — rato (4 expressões + braços + cevada) e gato.
- `6_objetos_efeitos/` — 28 efeitos e objetos de cena (lâmpada, ?, explosão, fumaça, calendário, carimbo, martelo, algemas etc.).

## Como usar no código (story.js)
```js
A('guarda', { expr:'shock', L:'up', R:'reach', lift:0.6, facing:0, step: walk(f), bob: 0.05, headTilt: 5, blink: blinkAt(f,seed) }, [x, DECK, z], seed, { s: 0.95 })
```
- `expr`: qualquer expressão da pasta 1. `L`/`R`: pose de braço da pasta 2. `facing`: -1 esquerda, 0 frente, 1 direita.
- `step`: fase do passo 0..1. `bob`: altura do pulo (m). `headTilt`: graus. `blink`: 0..1. `wv`: fase do aceno. `lift`: altura do braço em `reach`.
- Animais: `T.drawRat(p,{expr,L,R,barley,chew})`, `T.drawCat(p,{expr})`.
- Efeitos: `T.fxBulb(p,t)`, `T.fxBurst(p,t)`, `T.fxCalendar(p,{mes,ano,pop})`, etc. (t = progresso 0..1).
