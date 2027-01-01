# Vídeos 3D realistas

Short vertical (1080x1920, 30 fps) "O Semáforo Que Explodiu": bonecos 2D numa rua 3D, com narração e legendas.

## Como gerar o vídeo
Precisa de Node 22, Python 3, ffmpeg e Playwright com Chromium. Coloque a sua narração em `voice.mp3` (ela não fica neste repositório).

```bash
npm install && npx playwright install chromium
HASH="#pt-real-hd" MAP=work/map.json node render.mjs frames "0-1255"
ffmpeg -framerate 30 -i frames/f%04d.jpg -i voice.mp3 -vf "subtitles=work/cap_pt.ass" \
  -af "volume=8.2dB,alimiter=limit=0.89:level=false" -c:v libx264 -crf 25 -pix_fmt yuv420p -c:a aac -shortest video.mp4
```

## Para os próximos vídeos
- `kit-animacao-personagens/`: personagens, expressões, poses, movimentos, carro 3D, semáforo 3D e o código dos vídeos já feitos.
- `CLAUDE.md`: como trabalhar neste projeto.

## Objetos detalhados
`web/objetos.js` tem objetos prontos para qualquer vídeo. `node galeria.mjs` gera a folha em `objetos-previa/`. Antes de criar um objeto novo, siga `PADRAO-DE-OBJETOS.md`.

## Onde mexer
- `web/main.js`: rua, carros, semáforo, câmera e luz
- `web/hd.js`: árvores com folhas, prédios ao longe, calçada e texturas
- `web/story.js`: cenas e tempos
- `web/roman.js` e `web/toon.js`: personagens

Os tempos em `work/` valem para a narração original; outra voz precisa de novos tempos.
