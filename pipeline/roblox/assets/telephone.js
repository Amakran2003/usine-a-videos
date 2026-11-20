// Téléphone : petit téléphone portable (≈0,6 × 1,1) à tenir dans une main, coque de couleur et écran allumé ; carte() dessine en plus son écran en grand à l'image (contacts, appel en cours, pas de réponse, messagerie, batterie en charge avec son pourcentage) pour qu'on le lise en plan moyen. Options : couleur, contacts ([[nom, 'eclair' | 'flocon' | couleur], …]).
export const meta = { nom: 'telephone', options: { couleur: '#e8312a', contacts: [['PRÉSIDENT TONNERRE', 'eclair'], ['GÉNÉRAL GLAÇON', 'flocon']] } };
// origine au centre du téléphone, écran face vers +z, debout (le long de y)
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'téléphone';
  WD.mesh(WD.rbox(.62, 1.1, .14, .08), WD.mat(opt.couleur, { r: .35 }), 0, 0, 0, g);
  const c = document.createElement('canvas'); c.width = 64; c.height = 112; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 112); gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(1, '#3a7bd5'); x.fillStyle = gr; x.fillRect(0, 0, 64, 112);
  x.fillStyle = '#ffd21f'; x.fillRect(8, 20, 48, 14); x.fillStyle = '#bfefff'; x.fillRect(8, 44, 48, 14);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const e = new T.Mesh(new T.PlaneGeometry(.5, .92), new T.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .7, roughness: .3 }));
  e.position.z = .075; g.add(e);
  g.userData = { opt };
  return g;
}
// icônes dessinées (pas d'emoji : la police n'en a pas)
export function icone(x, kind, cx, cy, r) {
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7);
  x.fillStyle = kind === 'eclair' ? '#1c2a5a' : kind === 'flocon' ? '#dff6ff' : kind === 'gris' ? '#8a8f99' : kind; x.fill();
  if (kind === 'eclair' || kind === 'gris') {
    x.fillStyle = kind === 'gris' ? '#c8ccd4' : '#ffd21f'; x.beginPath(); const s = r / 40;
    [[8, -30], [-14, 4], [0, 4], [-8, 30], [16, -6], [2, -6], [10, -30]].forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, cx + a * s, cy + b * s)); x.closePath(); x.fill();
  } else if (kind === 'flocon') {
    x.strokeStyle = '#3aa0e8'; x.lineWidth = r * .14; x.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), L = r * .68;
      x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + c * L, cy + s * L); x.stroke();
      for (const d of [-1, 1]) { const b = a + d * .7; x.beginPath(); x.moveTo(cx + c * L * .55, cy + s * L * .55); x.lineTo(cx + c * L * .55 + Math.cos(b) * L * .3, cy + s * L * .55 + Math.sin(b) * L * .3); x.stroke(); }
    }
  }
  x.restore();
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function ligne(x, txt, cx, y, maxW, size, color) {
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = size; x.font = `${s}px "Archivo Black"`;
  while (x.measureText(txt).width > maxW && s > 12) { s -= 2; x.font = `${s}px "Archivo Black"`; } x.fillText(txt, cx, y);
}
// Écran en grand, dessiné à l'image (dans la fonction d'incrustation du plan) près du téléphone g.
// mode : 'contacts' | 'appel' | 'sans-reponse' | 'messagerie' | 'batterie' (o.pourcent) ; qui = index du contact ; k = 0..1 apparition ; pos = {x, y} pour forcer la place (pixels)
export function carte(WD, g, mode, o = {}) {
  const k = o.k ?? 1; if (k <= 0 || !g.visible) return; const x = WD.ctx, opt = g.userData.opt, t = o.t ?? 0;
  let p = o.pos; if (!p) { const s = WD.screenOf(g); if (!s.vis) return; p = { x: s.x + (o.dx ?? 0), y: s.y + (o.dy ?? -330) }; }
  const W = 330, H = 540, cx = Math.max(130 + W / 2, Math.min(WD.W - 130 - W / 2, p.x)), cy = Math.max(270 + H / 2, Math.min(1090 - H / 2, p.y));
  const e = WD.backOut(k); x.save(); x.translate(cx, cy); x.scale(e, e); x.translate(-W / 2, -H / 2);
  x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 24; x.shadowOffsetY = 8; x.fillStyle = opt.couleur; rr(x, 0, 0, W, H, 44); x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
  const ecran = mode === 'sans-reponse' || mode === 'messagerie' ? '#20242e' : '#ffffff';
  x.fillStyle = ecran; rr(x, 16, 26, W - 32, H - 52, 30); x.fill();
  x.fillStyle = '#1a1a1a'; rr(x, W / 2 - 34, 36, 68, 10, 5); x.fill();
  const C = opt.contacts, qui = C[o.qui ?? 0] || C[0];
  if (mode === 'batterie') {                     // écran de charge : pile, éclair et pourcentage (o.pourcent)
    x.fillStyle = '#10131c'; rr(x, 16, 26, W - 32, H - 52, 30); x.fill();
    const v = Math.max(0, Math.min(100, o.pourcent ?? 1)), bx = 85, by = 120, bw = W - 170, bh = 250;
    x.strokeStyle = '#ffffff'; x.lineWidth = 12; rr(x, bx, by, bw, bh, 20); x.stroke(); x.fillStyle = '#ffffff'; rr(x, W / 2 - 30, by - 24, 60, 22, 6); x.fill();
    const hh = (bh - 24) * Math.max(.035, v / 100); x.fillStyle = v < 20 ? '#ff3a4a' : '#5fe06a'; rr(x, bx + 12, by + bh - 12 - hh, bw - 24, hh, 8); x.fill();
    x.fillStyle = '#ffd21f'; x.beginPath(); [[12, -60], [-30, 8], [0, 8], [-14, 60], [30, -12], [2, -12], [18, -60]].forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, W / 2 + a, by + bh / 2 + b)); x.closePath(); x.fill();
    ligne(x, `${o.pourcent ?? 1} %`, W / 2, 438, W - 70, 76, v < 20 ? '#ff5a6a' : '#5fe06a');
    x.restore(); return;
  }
  if (mode === 'contacts') {
    ligne(x, 'CONTACTS', W / 2, 92, W - 70, 34, '#2a2a33'); x.fillStyle = '#e2e5ea'; x.fillRect(36, 122, W - 72, 4);
    C.forEach(([nom, ic], i) => {
      const y = 200 + i * 150; x.fillStyle = i % 2 ? '#eef8ff' : '#fff8e0'; rr(x, 30, y - 60, W - 60, 124, 22); x.fill();
      icone(x, ic, 86, y, 42); const [a, b] = nom.split(' '); ligne(x, a, 205, y - 18, 160, 28, '#2a2a33'); ligne(x, b || '', 205, y + 20, 160, 30, '#2a2a33');
    });
    ligne(x, '★ AMIS', W / 2, H - 70, W - 80, 28, '#e8312a');
  } else {
    const [nom, ic] = qui; const coupe = mode === 'sans-reponse';
    if (mode === 'appel') for (let r = 0; r < 3; r++) { const ph = ((t * 1.2 + r / 3) % 1); x.strokeStyle = `rgba(80,200,120,${1 - ph})`; x.lineWidth = 8; x.beginPath(); x.arc(W / 2, 190, 62 + ph * 70, 0, 7); x.stroke(); }
    icone(x, coupe ? 'gris' : ic, W / 2, 190, 62);
    const [a, b] = nom.split(' '); const enc = mode === 'appel' ? '#2a2a33' : '#ffffff';
    ligne(x, a, W / 2, 300, W - 70, 30, enc); ligne(x, b || '', W / 2, 340, W - 70, 34, enc);
    if (mode === 'appel') {
      ligne(x, 'APPEL' + '...'.slice(0, 1 + Math.floor(t * 3) % 3), W / 2, 400, W - 70, 34, '#2fa85a');
      x.fillStyle = '#2fa85a'; rr(x, 50, 438, W - 100, 46, 23); x.fill(); ligne(x, 'HAUT-PARLEUR', W / 2, 462, W - 130, 22, '#ffffff');
    } else if (coupe) {
      x.fillStyle = '#e8312a'; rr(x, 34, 382, W - 68, 92, 20); x.fill(); ligne(x, 'PAS DE', W / 2, 408, W - 90, 30, '#ffffff'); ligne(x, 'RÉPONSE', W / 2, 446, W - 90, 34, '#ffffff');
    } else {
      x.strokeStyle = '#ffffff'; x.lineWidth = 6; rr(x, 90, 384, W - 180, 54, 8); x.stroke();
      for (const s of [-1, 1]) { x.beginPath(); x.arc(W / 2 + s * 34, 411, 14, 0, 7); x.stroke(); }
      ligne(x, 'MESSAGERIE', W / 2, 466, W - 70, 32, '#ffd21f');
    }
  }
  x.restore();
}
