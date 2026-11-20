// Usage: node render3d.js <dossier_video relatif à la racine> [--preview t1,t2|shots] [--controle] [--from s --to e] [--fps 30] [--out fichier.mp4] [--theme nom]
// --controle : relit toute la vidéo sans la dessiner (controle.js) et liste ce qui gâche l'image (bouché, caché, vide, traverse) ;
//              écrit build/controle.json ; code 2 s'il reste des problèmes
// --theme : essaie un autre décor (voir themes.json) sans modifier script.json
// --workers N : rendu complet découpé en N morceaux rendus en même temps (un Chromium chacun), puis recollés sans réencodage
// --hq : haute qualité (qualite.js : occlusion ambiante, lumière d'ambiance, lueurs, sur-échantillonnage) ; fait pour le GPU
// --gpu : dessine avec la carte graphique (RunPod) au lieu de SwiftShader ; options de Chromium dans VILLE_GPU_ARGS (JSON),
//         choisies par gpu_sonde.js ; s'arrête (code 3) si le dessin retombe en logiciel
// Sert /mnt/project-files en local, ouvre index.html dans Chromium (WebGL logiciel), capture chaque image -> ffmpeg.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const ROOT = process.env.VILLE_ROOT || path.resolve(__dirname, '../../..'); const vdir = process.argv[2]; const a = process.argv.slice(3); const arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const fps = +arg('--fps', 30); const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
const th = arg('--theme'), workers = Math.max(1, +arg('--workers', 1) || 1), hq = a.includes('--hq'), gpu = a.includes('--gpu'), controle = a.includes('--controle');
const LOGICIEL = /swiftshader|llvmpipe|lavapipe|software/i;
const CHAUFFE_MIN = 3, CHAUFFE_MAX = 40;               // images dessinées à blanc au début de chaque morceau (voir plus bas)
const GPU_ARGS_DEFAUT = ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-gpu-rasterization'];
const lancement = () => gpu
  ? { channel: 'chromium', args: process.env.VILLE_GPU_ARGS ? JSON.parse(process.env.VILLE_GPU_ARGS) : GPU_ARGS_DEFAUT }
  : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };

// rendu parallèle : N processus enfants sur des tranches d'images contiguës, puis concaténation (-c copy)
function renduParallele() {
  const tm = JSON.parse(fs.readFileSync(path.join(ROOT, vdir, 'build/timings.json'), 'utf8'));
  const n0 = Math.round(+arg('--from', 0) * fps), n1 = Math.round(+arg('--to', tm.duration) * fps), per = Math.ceil((n1 - n0) / workers);
  const outF = arg('--out', path.join(ROOT, vdir, 'build/video_silent.mp4')), pd = path.join(ROOT, vdir, 'build/parts');
  fs.rmSync(pd, { recursive: true, force: true }); fs.mkdirSync(pd, { recursive: true });
  const parts = []; for (let x = n0, k = 0; x < n1; x += per, k++) parts.push({ a: x, b: Math.min(n1, x + per), f: path.join(pd, `part${String(k).padStart(2, '0')}.mp4`) });
  const enfants = []; const t0 = Date.now();
  const tranche = p => new Promise((ok, ko) => {
    const c = spawn(process.execPath, [__filename, vdir, '--fps', String(fps), '--from', String(p.a / fps), '--to', String(p.b / fps), '--out', p.f, ...(th ? ['--theme', th] : []), ...(hq ? ['--hq'] : []), ...(gpu ? ['--gpu'] : [])], { stdio: ['ignore', 'ignore', 'inherit'] });
    enfants.push(c); c.on('close', code => (code === 0 ? ok() : ko(new Error(`tranche ${p.a}-${p.b} : code ${code}`))));
  });
  Promise.all(parts.map(tranche)).then(() => {
    fs.writeFileSync(path.join(pd, 'liste.txt'), parts.map(p => `file '${p.f}'`).join('\n'));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(pd, 'liste.txt'), '-c', 'copy', outF], { stdio: 'inherit' });
    ff.on('close', code => {
      if (code !== 0) { console.error('recollage des morceaux échoué'); process.exit(1); }
      fs.rmSync(pd, { recursive: true, force: true }); console.log(`rendu ${n1 - n0} images en ${parts.length} morceaux : ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(0);
    });
  }).catch(e => { console.error(e.message); for (const c of enfants) c.kill('SIGTERM'); process.exit(1); });
}

if (!arg('--preview') && !controle && workers > 1) renduParallele();
else srv.listen(0, async () => {
  const port = srv.address().port;
  const browser = await chromium.launch(lancement());
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); }); page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://localhost:${port}/formats/dans_cette_ville/moteur/index.html?v=${encodeURIComponent(vdir)}${th ? '&theme=' + encodeURIComponent(th) : ''}${hq ? '&hq=1' : ''}${controle ? '&controle=1' : ''}`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 300000 });   // serveur chargé : le monde 3D peut être long à construire
  const info = await page.evaluate(() => window.info);
  console.error(`carte : ${info.gpu}${info.hq ? ' (haute qualité)' : ''}`);
  if (gpu && LOGICIEL.test(info.gpu)) { console.error('PAS DE GPU : le dessin est retombé en logiciel'); await browser.close(); process.exit(3); }
  const grab = async t => Buffer.from((await page.evaluate(t => window.renderAt(t), t)).split(',')[1], 'base64');
  const prev = arg('--preview');
  if (controle) { const code = await controler(page, info); await browser.close(); srv.close(); process.exit(code); }
  if (prev) {
    const od = path.join(ROOT, vdir, 'build/preview'); fs.rmSync(od, { recursive: true, force: true }); fs.mkdirSync(od, { recursive: true });
    let ts = prev === 'shots' ? info.spans.map(s => +(s[1] + (s[2] - s[1]) * 0.6).toFixed(2)) : prev.split(',').map(Number);
    for (const t of ts) { const t0 = Date.now(); fs.writeFileSync(path.join(od, `${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(t)); console.log('preview', t, Date.now() - t0, 'ms'); }
  } else {
    const from = +arg('--from', 0), to = +arg('--to', info.duration); const outF = arg('--out', path.join(ROOT, vdir, 'build/video_silent.mp4'));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', outF], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n0 = Math.round(from * fps), n1 = Math.round(to * fps); const t0 = Date.now();
    // 19/11 : sur GPU (RunPod), les 6 premières images de chaque morceau sortaient noires (la carte compile ses programmes en arrière-plan) :
    // un flash noir toutes les 50 images. On dessine d'abord le début du morceau à blanc, jusqu'à ce que l'image ne soit plus noire.
    const chauffer = async () => { let noire = true; for (let k = 0; k < CHAUFFE_MAX && (noire || k < CHAUFFE_MIN); k++) { await grab(n0 / fps); noire = await page.evaluate(() => window.imageNoire()); } return noire; };
    // 19/11 : un morceau entier est sorti noir (15 s) sur une RTX 3080 : la carte ne dessinait plus rien. On recharge la page une fois ;
    // si c'est encore noir, on continue : video.py repère les passages noirs et les refait sur le serveur.
    if (await chauffer()) {
      console.error('images noires au début du morceau : je recharge la page');
      await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.ready === true, null, { timeout: 300000 });
      if (await chauffer()) console.error('IMAGES NOIRES : la carte graphique ne dessine rien (passage refait ensuite sur le serveur)');
    }
    const prog = outF + '.progress';                 // « images faites total », lu par /statut
    for (let f = n0; f < n1; f++) {
      let b = await grab(f / fps);                    // une image noire (carte graphique pas prête) est redessinée, 5 fois au plus
      for (let k = 0; k < 5 && await page.evaluate(() => window.imageNoire()); k++) b = await grab(f / fps);
      if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - n0) % 150 === 0) console.log(`frame ${f}/${n1} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      if ((f - n0) % 30 === 0) fs.writeFileSync(prog, `${f - n0} ${n1 - n0}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.writeFileSync(prog, `${n1 - n0} ${n1 - n0}`);
  }
  console.log(JSON.stringify(info.spans)); await browser.close(); srv.close();
});

// --controle : un plan après l'autre, puis un rapport lisible (pour l'agent et pour le bot) et build/controle.json
async function controler(page, info) {
  const t0 = Date.now(), ips = +arg('--ips', 5), res = [];
  for (const [nom, s, e] of info.spans) res.push(await page.evaluate(([n, s, e, ips]) => window.controlePlan(n, s, e, ips), [nom, s, e, ips]));
  const f = x => x.toFixed(1), avec = res.filter(r => r.problemes.length), n = avec.reduce((k, r) => k + r.problemes.length, 0);
  const L = [`CONTRÔLE de ${vdir} : ${res.length} plans relus en ${Math.round((Date.now() - t0) / 1000)} s`];
  L.push(n ? `${n} problème(s) dans ${avec.length} plan(s) : corrige chacun (place la caméra, les figurants ou les objets autrement), puis relance --controle.` : 'Aucun problème : chaque image montre son sujet, rien ne bouche ni ne traverse.');
  for (const r of res) {
    if (!r.problemes.length && !r.retires.length) continue;
    L.push(`- ${r.plan} (${f(r.s)}–${f(r.e)} s) :`);
    for (const p of r.problemes) L.push(`  · ${p.type}, ${f(p.de)}–${f(p.a)} s : ${p.texte}`);
    if (r.retires.length) L.push(`  · à savoir : ${r.retires.join(', ')} ${r.retires.length > 1 ? 'sont retirés' : 'est retiré'} du plan par le moteur (${r.retires.length > 1 ? 'ils passaient' : 'il passait'} dans l'objectif ou devant ce que la caméra vise) ; s'il doit se voir, déplace-le ou la caméra`);
  }
  const rapport = L.join('\n'); console.log(rapport);
  fs.writeFileSync(path.join(ROOT, vdir, 'build/controle.json'), JSON.stringify({ problemes: n, plans: res, rapport }, null, 1));
  return n ? 2 : 0;
}
