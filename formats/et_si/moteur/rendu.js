// Rendu d'un épisode « Et si… » : node formats/et_si/moteur/rendu.js <episode.json> <timings.json> <sortie.mp4> [--preview t1,t2|phrases]
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '../../..'); const [EP, TM, OUT] = process.argv.slice(2); const a = process.argv.slice(5);
const prev = a.includes('--preview') ? a[a.indexOf('--preview') + 1] : null; const FPS = 30;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const rel = f => '/' + path.relative(ROOT, path.resolve(f)).split(path.sep).map(encodeURIComponent).join('/');
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', e => { console.error('ERREUR PAGE', e.message); process.exit(1); }); page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://localhost:${srv.address().port}/formats/et_si/moteur/index.html?ep=${rel(EP)}&tm=${rel(TM)}`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
  const info = await page.evaluate(() => window.info); const grab = async t => Buffer.from((await page.evaluate(t => window.renderAt(t), t)).split(',')[1], 'base64');
  if (prev) {
    fs.mkdirSync(OUT, { recursive: true }); const tm = JSON.parse(fs.readFileSync(TM, 'utf8'));
    const ts = prev === 'phrases' ? tm.phrases.map(p => +(p.debut + (p.fin - p.debut) * .75).toFixed(2)) : prev.split(',').map(Number);
    for (const t of ts) fs.writeFileSync(path.join(OUT, `${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(t));
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.ceil((info.duree + 1.2) * FPS), t0 = Date.now();
    for (let f = 0; f < n; f++) { const buf = await grab(f / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 300 === 0) console.log(`image ${f}/${n} ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
});
