// Relie script.json + timings.json + shots.js de la vidéo au moteur world.js
import * as WD from './world.js';
const q = new URLSearchParams(location.search); const vdir = q.get('v');
const script = await (await fetch(`/${vdir}/script.json`)).json();
const timings = await (await fetch(`/${vdir}/build/timings.json`)).json();
const shots = await import(`/${vdir}/shots.js`);
const presets = await (await fetch('/formats/dans_cette_ville/moteur/themes.json')).json();
await document.fonts.load('40px "Archivo Black"'); await document.fonts.load('800 40px "Bricolage Grotesque"');
// décor : script.theme (nom ou {base, ...}), ou ?theme=nom pour essayer un autre décor sans toucher au script
WD.buildWorld(q.get('theme') || script.theme || 'classique', presets); shots.setup(WD);
if (q.get('hq') === '1') (await import('./qualite.js')).activer(WD);   // haute qualité (rendu sur GPU, voir qualite.js)
// carte graphique qui « perd » son contexte (mémoire pleine…) : tout ce qu'elle dessine ensuite est noir ; on le signale
WD.renderer.domElement.addEventListener('webglcontextlost', () => { window.contextePerdu = true; console.error('CONTEXTE WEBGL PERDU'); });
const gl = WD.renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info');   // quelle carte dessine (GPU ou logiciel)
const gpu = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));

// mots : répartis dans chaque segment selon leur longueur (+ pauses de ponctuation)
const words = [], spans = [];
script.segments.forEach((seg, i) => {
  const tm = timings.segments[i]; const ws = seg.text.split(/\s+/).filter(Boolean);
  if (tm.words && tm.words.length === ws.length) { // vrais temps de la voix (ElevenLabs)
    tm.words.forEach((x, j) => words.push({ w: ws[j].replace(/[,;:]$/, ''), s: x.s, seg: i, j }));
  } else {
    const wt = ws.map(w => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2 + (/[.!?]$/.test(w) ? 5 : /[,;:]$/.test(w) ? 3 : 0));
    const tot = wt.reduce((a, b) => a + b, 0); let acc = 0;
    ws.forEach((w, j) => { const s = tm.start + acc / tot * (tm.end - tm.start); acc += wt[j]; words.push({ w: w.replace(/[,;:]$/, ''), s, seg: i, j }); });
  }
  const segEnd = i + 1 < timings.segments.length ? timings.segments[i + 1].start : timings.duration;
  const segWords = words.filter(x => x.seg === i); const n = seg.shots.length;
  seg.shots.forEach((name, k) => {
    let s = tm.start, e = segEnd;
    if (k > 0) s = segWords[Math.round(segWords.length * k / n)].s;
    if (k < n - 1) e = segWords[Math.round(segWords.length * (k + 1) / n)].s;
    spans.push({ name, s: i === 0 && k === 0 ? 0 : s, e, seg: i });
  });
});
for (let i = 0; i < words.length; i++) words[i].e = i + 1 < words.length ? Math.min(words[i + 1].s, words[i].s + 1.2) : words[i].s + 1;
window.info = { duration: timings.duration, gpu, hq: q.get('hq') === '1', spans: spans.map(s => [s.name, +s.s.toFixed(2), +s.e.toFixed(2)]) };

// pose la scène du plan sp à l'instant t (sans dessiner) ; renvoie l'incrustation du plan
const spanAt = t => spans.find(s => t >= s.s && t < s.e) || spans[spans.length - 1];
function poser(sp, t) {
  const fn = shots.shots[sp.name]; if (!fn) throw new Error('plan manquant: ' + sp.name);
  WD.hideAll(); const lt = t - sp.s, dur = sp.e - sp.s;
  return fn(t, WD.clamp(lt / dur), lt, dur) || null;
}
// avant le 1er dessin d'un plan : le moteur le rejoue à vide et retire, pour tout le plan, ce qui gêne la caméra (voir world.js)
let planPret = null; const retraits = {};
function preparer(sp) {
  if (planPret === sp) return; planPret = sp;
  retraits[sp.name] = WD.preparerPlan(u => poser(sp, sp.s + u * (sp.e - sp.s) * 0.999));
}
window.poser = (t) => { const sp = spanAt(t); preparer(sp); poser(sp, t); WD.poserRetraits(); return sp.name; };   // pour le contrôle
window.retraits = retraits;

window.renderAt = (t, noCaption) => {
  const sp = spanAt(t); preparer(sp);
  const overlay = poser(sp, t);
  const w = words.find(x => t >= x.s && t < x.e);
  WD.compose(g => { overlay && overlay(g); if (w && !noCaption) WD.caption(w.w, (t - w.s) / 0.4); if (timings.abonne != null) WD.abonnement(t - timings.abonne); });
  return WD.out.toDataURL('image/jpeg', 0.92);
};
// l'image qu'on vient de dessiner est-elle (presque) noire ? (render3d.js chauffe la carte graphique jusqu'à ce que non)
const _pt = document.createElement('canvas'); _pt.width = 27; _pt.height = 48; const _ptx = _pt.getContext('2d', { willReadFrequently: true });
window.imageNoire = () => { _ptx.drawImage(WD.out, 0, 0, 27, 48); const d = _ptx.getImageData(0, 0, 27, 48).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4) / 3 < 20; };
if (q.get('controle') === '1') window.controlePlan = (await import('./controle.js')).creer(WD);   // render3d.js --controle
window.ready = true;
