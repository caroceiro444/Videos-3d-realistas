// folha de prévia: node galeria.mjs (objetos) ou node galeria.mjs reacao
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const raiz = path.resolve('web');
const pagina = process.argv[2] || 'galeria', saida = pagina === 'galeria' ? 'objetos' : pagina;
const srv = http.createServer((q, s) => { const p = path.join(raiz, q.url.split('?')[0]); if (!p.startsWith(raiz) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('ERRO', e.message));
await pg.goto(`http://localhost:${srv.address().port}/${pagina}.html`); await pg.waitForFunction(() => window.png, null, { timeout: 150000 });
fs.mkdirSync('objetos-previa', { recursive: true }); fs.writeFileSync(`objetos-previa/${saida}.jpg`, Buffer.from((await pg.evaluate(() => window.png)).split(',')[1], 'base64'));
console.log(`objetos-previa/${saida}.jpg`); await b.close(); srv.close();
