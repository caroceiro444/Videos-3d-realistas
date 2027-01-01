---
name: kit-animacao-personagens
description: Personagens, expressões, poses, movimentos, roupas, animais, efeitos, carro 3D, semáforo 3D e cenários já prontos do usuário. Use antes de desenhar qualquer personagem ou objeto para um Short animado, junto com a skill de shorts animados.
---

# Kit de animação (material já pronto)

Antes de criar qualquer personagem, objeto ou cenário, procure aqui e reaproveite. Só desenhe o que não existir.

- `biblioteca/`: folhas de prévia em `biblioteca/folhas/` (veja `biblioteca/LEIA-ME.md`). O desenho é feito pelo código `roman.js`; para gerar os PNGs soltos, rode `gallery.mjs` dentro de `videos/semaforo/`.
- `objetos/carro/`: sedã em 4 cores (.glb) e `carro.js` (`makeCarKit(renderer)(cor, 'sedan'|'taxi')`).
- `objetos/semaforo/semaforo.glb`: semáforo moderno com braço sobre a rua.
- `videos/<nome>/`: código completo de cada vídeo (`web/roman.js` elenco, `web/main.js` cenário, `web/story.js` planos).
  - `semaforo`: rua moderna realista, carros, semáforo (abrir com `HASH="#pt-real"`). Tem o elenco mais completo, igual ao de `ratos`.
  - `ratos`: tribunal/França antiga, rato e gato.
  - `porco`, `sinodo`, `cacareco`: cenários e roupas próprios; alguns personagens só existem no `roman.js` de cada um.

## Como usar
1. Copie a pasta do vídeo mais parecido para um projeto novo (nunca edite o kit).
2. Para um personagem de outro vídeo, copie a entrada dele de `OUTFITS` no `roman.js` correspondente e rode `cat web/toonbase.js web/roman.js > web/toon.js`.
3. Edite `story.js` e renderize: `node render.mjs frames "0-N"` (precisa de Node 22, Playwright com Chromium).
