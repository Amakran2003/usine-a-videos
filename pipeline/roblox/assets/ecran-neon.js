// Écran néon : écran lumineux à cadre néon qui affiche une image dessinée qu'on change pendant le plan : un grand œil qui regarde où on veut (il cligne, se plisse), un portrait d'habitant (corne de licorne, tout en or), un pouce géant qui glisse sur un téléphone, quelqu'un sous la couette ébloui par son téléphone, une main dans des chips, une porte de toilettes fermée (avec chrono), un compteur (titre, grand nombre, portrait du gagnant), ou une affiche (lignes de texte néon, horloge, coupe dorée). Au mur, sur une borne (≈6 de haut) ou géant sur deux pylônes. Options : largeur, hauteur, cadre (couleur du néon), pied ('mur' | 'borne' | 'pylones'), image ({mode: 'oeil' | 'portrait' | 'pouce' | 'couette' | 'chips' | 'toilettes' | 'compteur' | 'affiche' | 'eteint', …}), px (largeur de l'image en pixels).
export const meta = { nom: 'ecran-neon', options: { largeur: 5, hauteur: 3.4, cadre: '#ff3df2', pied: 'mur', image: { mode: 'oeil' }, px: 512 } };
// Origine : au centre de l'écran pour 'mur' (à coller sur une façade, face vers +z) ; au pied (y = 0) pour 'borne' et 'pylones'.
// g.userData.centreY = hauteur du centre de l'écran au-dessus de l'origine (pour viser l'écran).

const cache = new Map();
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); };
const q = (v, s = .1) => Math.round((v || 0) / s) * s;
const FONDS = { rose: ['#2a0838', '#5a0f5e'], bleu: ['#06143a', '#0f3f6e'], violet: ['#140a3a', '#3a1670'], or: ['#3a2400', '#7a5200'] };

function fond(g, W, H, f = 'violet') {
  const [a, b] = FONDS[f] || FONDS.violet; const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * .7);
  gr.addColorStop(0, b); gr.addColorStop(1, a); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.035)'; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);     // lignes d'écran
}
function neonTexte(g, txt, x, y, taille, couleur, maxW) {
  let s = taille; g.font = `${s}px "Archivo Black"`; while (maxW && g.measureText(txt).width > maxW && s > 10) { s -= 2; g.font = `${s}px "Archivo Black"`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = couleur; g.shadowBlur = s * .45; g.lineWidth = s * .16; g.strokeStyle = '#140820'; g.strokeText(txt, x, y);
  g.fillStyle = couleur; g.fillText(txt, x, y); g.shadowBlur = 0;
}

// ---------- l'œil ----------
function oeil(g, W, H, s) {
  fond(g, W, H, s.fond || 'violet');
  const cx = W / 2, cy = H / 2, rx = Math.min(W * .42, H * .78), ry = Math.min(H * .34, rx * .62);
  const ferme = s.ferme || 0, pl = s.plisse || 0, haut = Math.max(.02, (1 - ferme) * (1 - pl * .62)), bas = Math.max(.02, (1 - ferme * .3) * (1 - pl * .5));
  const amande = () => { g.beginPath(); g.moveTo(cx - rx, cy); g.quadraticCurveTo(cx, cy - ry * 2 * haut, cx + rx, cy); g.quadraticCurveTo(cx, cy + ry * 2 * bas, cx - rx, cy); g.closePath(); };
  const neon = s.neon || '#3df5ff';
  g.save(); g.shadowColor = neon; g.shadowBlur = 40; amande(); g.fillStyle = '#ffffff'; g.fill(); g.restore();
  g.save(); amande(); g.clip();
  const sh = g.createLinearGradient(0, cy - ry, 0, cy + ry); sh.addColorStop(0, '#d8d0f0'); sh.addColorStop(.35, '#ffffff'); sh.addColorStop(1, '#efe6ff'); g.fillStyle = sh; g.fillRect(cx - rx, cy - ry * 2, rx * 2, ry * 4);
  const ix = cx + (s.rx || 0) * rx * .5, iy = cy + (s.ry || 0) * ry * .45, ir = ry * .98;
  const gi = g.createRadialGradient(ix, iy - ir * .2, ir * .1, ix, iy, ir); gi.addColorStop(0, s.iris2 || '#bafcff'); gi.addColorStop(.55, s.iris || '#2bb8ff'); gi.addColorStop(1, '#0a2a7a');
  g.fillStyle = gi; ell(g, ix, iy, ir, ir); g.fill();
  g.fillStyle = '#0a0612'; ell(g, ix, iy, ir * .48, ir * .48); g.fill();
  g.fillStyle = '#ffffff'; ell(g, ix - ir * .35, iy - ir * .38, ir * .22, ir * .17, -.5); g.fill(); ell(g, ix + ir * .3, iy + ir * .3, ir * .09, ir * .09); g.fill();
  g.restore();
  // contour + cils
  g.save(); g.shadowColor = neon; g.shadowBlur = 24; g.strokeStyle = neon; g.lineWidth = Math.max(6, ry * .1); amande(); g.stroke();
  g.lineCap = 'round'; g.lineWidth = Math.max(5, ry * .08);
  for (let k = -3; k <= 3; k++) {
    const u = k / 4.2, x = cx + u * rx, y = cy - ry * 2 * haut * (1 - u * u) * .5 - ry * 2 * haut * .0;   // point du bord supérieur (approché)
    const yy = cy + (1 - u * u) * (-ry * haut), a = -Math.PI / 2 + u * .9;
    g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.cos(a) * ry * .34, yy + Math.sin(a) * ry * .34); g.stroke(); void y;
  }
  g.restore();
}

// ---------- portrait ----------
export function portrait(WD, g, x, y, S, p = {}) {
  const peau = p.peau || '#ffd8b5', cheveux = p.cheveux || '#4a3020', haut = p.haut || '#9aa0a8';
  const gr = g.createRadialGradient(x + S / 2, y + S * .45, 4, x + S / 2, y + S / 2, S * .75);
  gr.addColorStop(0, p.or ? '#fff1a8' : p.corne ? '#ffd0f5' : '#bfe8ff'); gr.addColorStop(1, p.or ? '#c88a00' : p.corne ? '#b04fd8' : '#3a6ad8');
  g.fillStyle = gr; g.fillRect(x, y, S, S);
  if (p.or || p.corne) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 14; k++) { const a = k * 2.4, d = S * (.3 + (k % 4) * .05); const sx = x + S / 2 + Math.cos(a) * d * 1.2, sy = y + S * .45 + Math.sin(a) * d; g.save(); g.translate(sx, sy); g.rotate(Math.PI / 4); g.fillRect(-S * .012, -S * .012, S * .024, S * .024); g.restore(); } }
  g.fillStyle = haut; rr(g, x + S * .12, y + S * .78, S * .76, S * .4, S * .12); g.fill();             // épaules
  const hw = S * .6, hh = S * .56, hx = x + S / 2 - hw / 2, hy = y + S * .2;
  if (p.corne) {                                                                                        // crinière arc-en-ciel derrière la tête
    const cs = ['#ff5a8a', '#ffb43a', '#ffe14d', '#6be36b', '#3db7ff', '#a86bff'];
    cs.forEach((c, k) => { g.fillStyle = c; rr(g, hx + hw * .78 + k * S * .018, hy + k * S * .07, S * .14, S * .2, S * .06); g.fill(); });
  }
  g.fillStyle = peau; rr(g, hx, hy, hw, hh, S * .16); g.fill();
  g.fillStyle = cheveux; rr(g, hx - S * .02, hy - S * .04, hw + S * .04, hh * .3, S * .12); g.fill();
  const ft = WD.faceTex(p.expr || 'grin', p.f || {}); g.drawImage(ft.image, hx + hw * .03, hy + hh * .02, hw * .94, hh * .94);
  if (p.corne) {                                                                                        // corne dorée torsadée
    const bx = x + S / 2, by = hy - S * .02; g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(bx - S * .08, by); g.lineTo(bx + S * .08, by); g.lineTo(bx + S * .02, by - S * .26); g.closePath(); g.fill();
    g.strokeStyle = '#d08a00'; g.lineWidth = S * .012; for (let k = 1; k <= 3; k++) { const yy = by - k * S * .06; g.beginPath(); g.moveTo(bx - S * .07 + k * S * .02, yy + S * .02); g.lineTo(bx + S * .07 - k * S * .015, yy - S * .01); g.stroke(); }
  }
  if (p.or) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x, y + S * .3); g.lineTo(x + S * .25, y); g.lineTo(x + S * .4, y); g.lineTo(x, y + S * .45); g.fill(); }
}

// ---------- les autres images ----------
function pouce(g, W, H, s) {
  fond(g, W, H, 'bleu');
  const pw = Math.min(W * .5, H * .52), ph = H * .9, px = W / 2 - pw / 2, py = H * .05, k = s.glisse || 0;
  g.fillStyle = '#101018'; rr(g, px - 8, py - 8, pw + 16, ph + 16, 26); g.fill();
  g.save(); rr(g, px, py, pw, ph, 18); g.clip();
  g.fillStyle = '#1c1430'; g.fillRect(px, py, pw, ph);
  const off = -k * ph * .55;
  for (let j = 0; j < 2; j++) { const yy = py + ph * .06 + off + j * ph * .95; const gr = g.createLinearGradient(0, yy, 0, yy + ph * .85); gr.addColorStop(0, j ? '#3df5ff' : '#ff3df2'); gr.addColorStop(1, j ? '#2b59c3' : '#7a2fd0'); g.fillStyle = gr; rr(g, px + pw * .06, yy, pw * .88, ph * .85, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, px + pw / 2, yy + ph * .35, pw * .18, pw * .18); g.fill(); }
  g.restore();
  if (k > .02) { g.save(); g.globalAlpha = Math.min(1, k * 3); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round'; const ax = px + pw + W * .08, ay = H * .4; g.beginPath(); g.moveTo(ax - 22, ay + 10); g.lineTo(ax, ay - 14); g.lineTo(ax + 22, ay + 10); g.stroke(); g.beginPath(); g.moveTo(ax, ay - 12); g.lineTo(ax, ay + 50); g.stroke(); g.restore(); }
  // le pouce, qui monte avec la glissade
  const tx = px + pw * .62, ty = py + ph * (.66 - k * .4), tw = pw * .3;
  g.fillStyle = '#f0b585'; rr(g, tx - tw / 2, ty, tw, H, tw * .5); g.fill();
  g.fillStyle = '#ffd8c8'; rr(g, tx - tw * .3, ty + tw * .12, tw * .6, tw * .55, tw * .25); g.fill();
  g.strokeStyle = 'rgba(120,60,30,.5)'; g.lineWidth = 5; g.beginPath(); g.moveTo(tx - tw * .3, ty + tw * 1.1); g.lineTo(tx + tw * .3, ty + tw * 1.1); g.stroke();
}
function couette(g, W, H) {
  g.fillStyle = '#0a0a22'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#2a1a3a'; g.fillRect(0, H * .72, W, H * .28);                                    // lit
  g.fillStyle = '#f2f2ff'; rr(g, W * .08, H * .48, W * .22, H * .2, 18); g.fill();                    // oreiller
  g.fillStyle = '#3a6ad8'; g.beginPath(); g.moveTo(W * .1, H * .78); g.bezierCurveTo(W * .15, H * .3, W * .55, H * .28, W * .62, H * .55); g.bezierCurveTo(W * .75, H * .5, W * .9, H * .6, W * .95, H * .8); g.closePath(); g.fill();
  g.strokeStyle = '#5a8af0'; g.lineWidth = 6; for (const u of [.3, .5, .7]) { g.beginPath(); g.moveTo(W * u, H * .4 + u * 40); g.quadraticCurveTo(W * (u + .05), H * .6, W * (u + .02), H * .78); g.stroke(); }
  // le téléphone qui éblouit, sous le bord de la couette
  const lx = W * .34, ly = H * .5, gr = g.createRadialGradient(lx, ly, 2, lx, ly, W * .55);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(255,255,240,.95)'); gr.addColorStop(.4, 'rgba(200,230,255,.35)'); gr.addColorStop(1, 'rgba(200,230,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 8; g.lineCap = 'round';
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; g.beginPath(); g.moveTo(lx + Math.cos(a) * W * .1, ly + Math.sin(a) * W * .1); g.lineTo(lx + Math.cos(a) * W * .22, ly + Math.sin(a) * W * .22); g.stroke(); }
  g.fillStyle = '#ffffff'; rr(g, lx - 14, ly - 22, 28, 44, 6); g.fill();
}
function chips(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a1450'); gr.addColorStop(1, '#4a1a5a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c0306a'; rr(g, W * .05, H * .52, W * .9, H * .3, 22); g.fill(); rr(g, W * .05, H * .3, W * .14, H * .5, 18); g.fill();   // canapé
  g.fillStyle = '#ff7f50'; rr(g, W * .2, H * .44, W * .48, H * .16, 30); g.fill();                    // le corps allongé
  g.fillStyle = '#ffd8b5'; ell(g, W * .17, H * .44, H * .12, H * .12); g.fill();                       // la tête
  g.fillStyle = '#1e1418'; ell(g, W * .15, H * .42, 5, 7); g.fill(); ell(g, W * .2, H * .42, 5, 7); g.fill();
  g.fillStyle = '#2f3b8a'; rr(g, W * .66, H * .46, W * .24, H * .12, 20); g.fill();                    // les jambes
  // le paquet de chips et la main dedans
  g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(W * .44, H * .44); g.lineTo(W * .62, H * .44); g.lineTo(W * .6, H * .12); g.lineTo(W * .46, H * .12); g.closePath(); g.fill();
  neonTexte(g, 'CHIPS', W * .53, H * .3, H * .085, '#ff3a2a', W * .14);
  g.fillStyle = '#ff7f50'; g.save(); g.translate(W * .38, H * .42); g.rotate(-.9); rr(g, 0, -12, W * .14, 24, 12); g.fill(); g.restore();
  g.fillStyle = '#ffd8b5'; ell(g, W * .48, H * .17, 16, 14); g.fill();
  g.fillStyle = '#f2c230'; for (let k = 0; k < 9; k++) { ell(g, W * (.3 + (k * .07) % .4), H * (.6 + (k % 3) * .03), 6, 4, k); g.fill(); }
}
function toilettes(g, W, H, s) {
  g.fillStyle = '#bfe6ff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8cc8ee'; g.lineWidth = 3;
  for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const dw = W * .34, dh = H * .86, dx = W / 2 - dw / 2, dy = H - dh;
  g.fillStyle = '#8a5a32'; rr(g, dx - 10, dy - 10, dw + 20, dh + 20, 8); g.fill(); g.fillStyle = '#c98a4a'; rr(g, dx, dy, dw, dh + 10, 6); g.fill();
  g.strokeStyle = '#a86a32'; g.lineWidth = 6; g.strokeRect(dx + dw * .14, dy + dh * .1, dw * .72, dh * .34); g.strokeRect(dx + dw * .14, dy + dh * .52, dw * .72, dh * .38);
  g.fillStyle = '#ffd23a'; ell(g, dx + dw * .84, dy + dh * .52, 10, 10); g.fill();
  g.fillStyle = '#ffffff'; rr(g, dx + dw * .28, dy + dh * .16, dw * .44, dh * .2, 10); g.fill();
  g.fillStyle = '#1a1a2a'; g.font = `${Math.round(dh * .15)}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WC', dx + dw / 2, dy + dh * .265);
  g.fillStyle = '#e8312a'; ell(g, dx + dw * .84, dy + dh * .44, 9, 9); g.fill();
  if (s.chrono) { g.fillStyle = 'rgba(10,10,30,.85)'; rr(g, W * .7, H * .06, W * .27, H * .2, 14); g.fill(); neonTexte(g, s.chrono, W * .835, H * .16, H * .13, '#ff3a5a', W * .24); }
}
function compteur(WD, g, W, H, s) {
  fond(g, W, H, 'violet');
  g.save(); g.strokeStyle = '#3df5ff'; g.shadowColor = '#3df5ff'; g.shadowBlur = 20; g.lineWidth = 8; rr(g, 14, 14, W - 28, H - 28, 26); g.stroke(); g.restore();
  neonTexte(g, s.titre || 'TES SECONDES', W / 2, H * .15, H * .12, '#3df5ff', W * .86);
  if (s.portrait) {
    const S = H * .64; portrait(WD, g, W * .06, H * .28, S, s.portrait);
    g.save(); g.strokeStyle = '#ffe03d'; g.lineWidth = 8; g.shadowColor = '#ffe03d'; g.shadowBlur = 16; g.strokeRect(W * .06, H * .28, S, S); g.restore();
    if (s.nombre != null) neonTexte(g, String(s.nombre), W * .06 + S + (W * .94 - W * .06 - S) / 2, H * .6, H * .28, s.couleur || '#ffe03d', W * .94 - W * .06 - S - 20);
  } else if (s.nombre != null) neonTexte(g, String(s.nombre), W / 2, H * .6, H * .36, s.couleur || '#ffe03d', W * .86);
}
// affiche : lignes de texte néon centrées ([[texte, couleur, taille relative], …]) ; coupe: true dessine une coupe dorée sous le texte
function affiche(g, W, H, s) {
  fond(g, W, H, s.fond || 'violet');
  g.save(); g.strokeStyle = s.cadre || '#3df5ff'; g.shadowColor = g.strokeStyle; g.shadowBlur = 20; g.lineWidth = 8; rr(g, 14, 14, W - 28, H - 28, 26); g.stroke(); g.restore();
  const L = s.lignes || [], hc = s.coupe ? H * .42 : 0, tot = L.reduce((a, l) => a + (l[2] || 1), 0) || 1, zone = H * .84 - hc;
  let y = H * .08;
  L.forEach(([txt, c, k = 1]) => { const h = zone * k / tot; neonTexte(g, txt, W / 2, y + h / 2, h * .78, c || '#ffe03d', W * .86); y += h; });
  if (s.coupe) {
    const cx = W / 2, cy = y + hc * .5, S = hc * .9;
    const gr = g.createLinearGradient(cx - S * .3, 0, cx + S * .3, 0); gr.addColorStop(0, '#b8860b'); gr.addColorStop(.45, '#fff2a0'); gr.addColorStop(1, '#d9a400');
    g.save(); g.shadowColor = '#ffd23a'; g.shadowBlur = 30; g.fillStyle = gr;
    g.beginPath(); g.moveTo(cx - S * .3, cy - S * .42); g.lineTo(cx + S * .3, cy - S * .42); g.quadraticCurveTo(cx + S * .3, cy + S * .05, cx + S * .05, cy + S * .1); g.lineTo(cx + S * .05, cy + S * .28); g.lineTo(cx - S * .05, cy + S * .28); g.lineTo(cx - S * .05, cy + S * .1); g.quadraticCurveTo(cx - S * .3, cy + S * .05, cx - S * .3, cy - S * .42); g.fill();
    rr(g, cx - S * .2, cy + S * .28, S * .4, S * .14, 6); g.fill();
    g.lineWidth = S * .05; g.strokeStyle = '#ffd23a'; for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * S * .3, cy - S * .22, S * .13, d > 0 ? -Math.PI / 2 : Math.PI / 2, d > 0 ? Math.PI / 2 : Math.PI * 1.5); g.stroke(); }
    g.restore();
  }
}
function eteint(g, W, H) {
  g.fillStyle = '#07070d'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(W * .1, H); g.lineTo(W * .45, 0); g.lineTo(W * .62, 0); g.lineTo(W * .27, H); g.fill();
}

function texture(WD, W, H, s) {
  const key = W + 'x' + H + JSON.stringify(s); let t = cache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  switch (s.mode) {
    case 'oeil': oeil(g, W, H, s); break;
    case 'portrait': fond(g, W, H, 'violet'); { const S = Math.min(W, H) * .92; portrait(WD, g, W / 2 - S / 2, H / 2 - S / 2, S, s.qui || s); } break;
    case 'pouce': pouce(g, W, H, s); break;
    case 'couette': couette(g, W, H); break;
    case 'chips': chips(g, W, H); break;
    case 'toilettes': toilettes(g, W, H, s); break;
    case 'compteur': compteur(WD, g, W, H, s); break;
    case 'affiche': affiche(g, W, H, s); break;
    default: eteint(g, W, H);
  }
  t = new WD.THREE.CanvasTexture(c); t.colorSpace = WD.THREE.SRGBColorSpace; t.anisotropy = 4;
  if (cache.size > 400) { const k0 = cache.keys().next().value; cache.get(k0).dispose(); cache.delete(k0); }
  cache.set(key, t); return t;
}
// arrondit les réglages qui bougent (regard, paupière, glissade) : peu d'images différentes à dessiner
function normalise(s) {
  const o = { ...s };
  for (const k of ['rx', 'ry']) if (k in o) o[k] = q(o[k], .1);
  for (const k of ['ferme', 'plisse', 'glisse']) if (k in o) o[k] = q(o[k], .05);
  return o;
}

export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'écran néon';
  const w = opt.largeur, h = opt.hauteur, W = opt.px, H = Math.round(opt.px * h / w);
  const cy = opt.pied === 'mur' ? 0 : opt.pied === 'borne' ? 2.9 + h / 2 : 6.5 + h / 2;
  const cadre = WD.mat('#16121f', { r: .4, vernis: .5 }), neon = new T.MeshBasicMaterial({ color: opt.cadre, toneMapped: false });
  const ep = Math.max(.25, w * .035);
  WD.mesh(WD.rbox(w + ep * 2, h + ep * 2, .4, .15), cadre, 0, cy, -.1, g);
  for (const [x, y, ww, hh] of [[0, h / 2 + ep * .5, w + ep * 1.4, .12], [0, -h / 2 - ep * .5, w + ep * 1.4, .12], [w / 2 + ep * .5, 0, .12, h + ep * 1.4], [-w / 2 - ep * .5, 0, .12, h + ep * 1.4]]) {
    const m = new T.Mesh(new T.BoxGeometry(ww, hh, .12), neon); m.position.set(x, cy + y, .12); g.add(m);
  }
  const ecranM = new T.MeshBasicMaterial({ map: texture(WD, W, H, normalise(opt.image)), toneMapped: false });
  const ecran = new T.Mesh(new T.PlaneGeometry(w, h), ecranM); ecran.position.set(0, cy, .12); g.add(ecran);
  if (opt.pied === 'borne') {
    WD.mesh(new T.CylinderGeometry(.18, .22, cy - h / 2, 10), WD.mat('#22222e', { m: .5, r: .4 }), 0, (cy - h / 2) / 2, -.1, g);
    WD.mesh(WD.rbox(1.6, .3, 1.2, .1), WD.mat('#22222e', { m: .5 }), 0, .15, -.1, g);
    const b = new T.Mesh(new T.BoxGeometry(1.5, .08, 1.1), neon); b.position.set(0, .32, -.1); g.add(b);
  }
  if (opt.pied === 'pylones') {
    for (const sx of [-1, 1]) {
      WD.mesh(WD.rbox(1, cy - h / 2 + .4, 1, .2), WD.mat('#22222e', { m: .4, r: .4 }), sx * w * .32, (cy - h / 2 + .4) / 2, -.3, g);
      const n = new T.Mesh(new T.BoxGeometry(.14, cy - h / 2 - 1, .14), neon); n.position.set(sx * w * .32, (cy - h / 2) / 2, .22); g.add(n);
    }
    WD.mesh(WD.rbox(w * .8, .6, 2.4, .2), WD.mat('#22222e', { m: .4 }), 0, .3, -.3, g);
  }
  g.userData = { WD, W, H, ecranM, neon, cadre: opt.cadre, centreY: cy, image: opt.image };
  return g;
}
// change l'image affichée : afficher(g, {mode: 'oeil', rx: -.6, ferme: 0}) ; {mode: 'portrait', qui: {peau, cheveux, haut, expr, corne, or}} ;
// {mode: 'pouce', glisse: 0..1} ; {mode: 'toilettes', chrono: '22:00'} ; {mode: 'compteur', titre, nombre, portrait: {…}} ;
// {mode: 'affiche', lignes: [[texte, couleur, taille relative], …], coupe: true/false, fond: 'violet' | 'rose' | 'bleu' | 'or', cadre} ; {mode: 'eteint'}
export function afficher(g, image) {
  const u = g.userData; const t = texture(u.WD, u.W, u.H, normalise(image)); if (u.ecranM.map !== t) u.ecranM.map = t; u.image = image;
}
// grésille 0..1 : l'image tremble et faiblit ; eclat : plus lumineux ; eteint : écran noir sans toucher à l'image
export function anime(g, t, o = {}) {
  const u = g.userData; const gr = o.gresille || 0;
  const k = o.eteint ? .08 : (1 - gr * (.35 + .35 * Math.abs(Math.sin(t * 37) * Math.sin(t * 13)))) * (o.eclat ?? 1);
  u.ecranM.color.setScalar(Math.max(0, k));
}
