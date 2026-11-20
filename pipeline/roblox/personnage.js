// Personnages « mignons et brillants » (refaits le 19/11 à la demande d'Abder, sur le modèle de sa collection) :
// grosse tête ronde, grands yeux qui brillent, joues roses, expressions franches qui font bouger tout le corps, plastique verni.
// Mêmes hauteurs qu'avant pour la caméra et le contrôle : ~5,3 de haut ; poitrine à y≈2,5, visage à y≈4,3 (VISAGE_Y).
// Les parties gardent leur ordre (bras : [manche, main] ; tête : [crâne, visage, cheveux…]) : les assets s'y accrochent.
import * as THREE from 'three';
import { mat, mesh, rbox, scene, actors, makeCluster } from './world.js';

export const TETE = 1.5;                           // échelle de la tête : grosse tête = mignon
const HANCHE = 1.55, EPAULE = 3.1, COU = 3.3, ASSIS = .55;
export const VISAGE_Y = COU + .66 * TETE;          // hauteur du visage (≈4,3) : où viser pour un gros plan
const SKINS = { a: '#ffd8b5', b: '#f0b585', c: '#c98654', d: '#8a5634', e: '#ffe4cf' };
const INK = '#1e1418', BOUCHE = '#5a1520', LANGUE = '#ff7d8e', LARME = 'rgba(110,200,255,.92)';
const VERNIS = { vernis: .7, r: .38 }, PEAU = { r: .66, brut: true };   // peau mate : un visage verni fait un reflet carré

// ---------- le visage (dessiné, 512 px) ----------
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
function texture(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function coeur(g, x, y, s, couleur) {
  g.fillStyle = couleur; g.beginPath(); g.moveTo(x, y + s * .9);
  g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.2, x, y - s * .45);
  g.bezierCurveTo(x + s * .8, y - s * 1.2, x + s * 1.5, y - s * .1, x, y + s * .9); g.fill();
  g.fillStyle = '#fff'; ell(g, x - s * .45, y - s * .4, s * .22, s * .16, -.6); g.fill();
}
function etoile(g, x, y, s) {
  g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * .45 : s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath(); g.fillStyle = '#ffd21f'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#b8860b'; g.stroke();
  g.fillStyle = '#fff'; ell(g, x - s * .2, y - s * .25, s * .14, s * .1); g.fill();
}
// un œil ; gauche = œil côté gauche de l'image (pour l'inclinaison des paupières)
function oeil(g, x, y, kind, f, [lx, ly], gauche) {
  const rx = 40, ry = 52, cx = x + lx * 9, cy = y + ly * 7;
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 14;
  if (kind === 'closed') { g.beginPath(); g.arc(x, y - 16, 36, Math.PI * .18, Math.PI * .82); g.stroke(); return; }
  if (kind === 'happy') { g.beginPath(); g.arc(x, y + 22, 36, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
  if (kind === 'heart') { coeur(g, x, y, 46, '#ff3d6e'); return; }
  if (kind === 'star') { etoile(g, x, y, 54); return; }
  if (kind === 'wide') {
    g.fillStyle = '#fff'; ell(g, x, y, rx + 6, ry + 4); g.fill(); g.lineWidth = 8; g.stroke();
    g.fillStyle = INK; ell(g, cx, cy + 4, f.scared ? 11 : 16, f.scared ? 13 : 19); g.fill();
    g.fillStyle = '#fff'; ell(g, cx - 5, cy - 3, 5, 5); g.fill(); return;
  }
  // œil « grain de café » qui brille ; half / lid / sly : une paupière en coupe le haut
  g.save();
  if (kind === 'half') { g.beginPath(); g.rect(x - 60, y - 6, 120, 80); g.clip(); }
  if (kind === 'lid') { const s = gauche ? 1 : -1; g.beginPath(); g.moveTo(x - 60, y - 34 - s * 16); g.lineTo(x + 60, y - 34 + s * 16); g.lineTo(x + 60, y + 80); g.lineTo(x - 60, y + 80); g.closePath(); g.clip(); }
  if (kind === 'sly') { g.beginPath(); g.rect(x - 60, y - 18, 120, 90); g.clip(); }
  g.fillStyle = INK; ell(g, cx, cy, rx, ry); g.fill();
  const d = g.createLinearGradient(0, cy - ry, 0, cy + ry); d.addColorStop(0, INK); d.addColorStop(.5, INK); d.addColorStop(1, f.eyes || '#5a3426');
  g.fillStyle = d; ell(g, cx, cy + 5, rx - 8, ry - 9); g.fill();
  g.fillStyle = '#fff'; ell(g, cx - rx * .3 + lx * 3, cy - ry * .34, rx * .36, ry * .3, -.3); g.fill();
  ell(g, cx + rx * .34, cy + ry * .4, rx * .15, rx * .15); g.fill();
  if (f.shine) { ell(g, cx + rx * .1, cy - ry * .55, rx * .12, rx * .12); g.fill(); }        // yeux mouillés (triste, ému)
  g.restore();
  if (kind === 'half' || kind === 'sly') { g.lineWidth = 12; g.beginPath(); g.moveTo(x - 40, y + (kind === 'half' ? -6 : -18)); g.lineTo(x + 40, y + (kind === 'half' ? -6 : -18)); g.stroke(); }
  if (kind === 'lid') { const s = gauche ? 1 : -1; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 42, y - 34 - s * 11); g.lineTo(x + 42, y - 34 + s * 11); g.stroke(); }
  if (f.lashes) { g.lineWidth = 8; const s = gauche ? -1 : 1; for (const k of [0, 1]) { g.beginPath(); g.moveTo(x + s * (30 + k * 8), y - 36 + k * 14); g.lineTo(x + s * (50 + k * 8), y - 50 + k * 14); g.stroke(); } }
}
// sourcils : inner = hauteur du bout côté nez, outer = côté tempe (négatif = plus haut)
function sourcil(g, x, y, gauche, inner, outer, c) {
  const xi = x + (gauche ? 34 : -34), xo = x + (gauche ? -34 : 34);
  g.strokeStyle = c; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(xo, y + outer); g.quadraticCurveTo(x, y + Math.min(inner, outer) - 10, xi, y + inner); g.stroke();
}
function bouche(g, kind, my) {
  g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  const ouverte = (w, h, dents = false, langue = true) => {
    g.beginPath(); g.moveTo(256 - w, my - 12); g.quadraticCurveTo(256, my - 12 - h * .12, 256 + w, my - 12); g.quadraticCurveTo(256 + w * .9, my + h, 256, my + h); g.quadraticCurveTo(256 - w * .9, my + h, 256 - w, my - 12); g.closePath();
    g.fillStyle = BOUCHE; g.fill(); g.save(); g.clip();
    if (langue) { g.fillStyle = LANGUE; ell(g, 256, my + h * .85, w * .55, h * .38); g.fill(); }
    if (dents) { g.fillStyle = '#fff'; g.fillRect(256 - w, my - 26, w * 2, 26); }
    g.restore(); g.lineWidth = 8; g.stroke();
  };
  const rond = (rx, ry) => { g.fillStyle = BOUCHE; ell(g, 256, my + 8, rx, ry); g.fill(); g.save(); g.clip(); g.fillStyle = LANGUE; ell(g, 256, my + 8 + ry * .7, rx * .7, ry * .45); g.fill(); g.restore(); g.lineWidth = 8; g.stroke(); };
  const vague = (w, a) => { g.lineWidth = 10; g.beginPath(); g.moveTo(256 - w, my + 6); for (let i = 1; i <= 6; i++) g.lineTo(256 - w + i * w / 3, my + 6 + (i % 2 ? -a : a)); g.stroke(); };
  switch (kind) {
    case 'smile': g.beginPath(); g.arc(256, my - 40, 42, Math.PI * .22, Math.PI * .78); g.stroke(); break;
    case 'grin': ouverte(50, 52, true); break;
    case 'laugh': ouverte(66, 74, true); break;
    case 'sad': g.beginPath(); g.arc(256, my + 46, 38, Math.PI * 1.22, Math.PI * 1.78); g.stroke(); break;
    case 'cry': g.beginPath(); g.moveTo(206, my + 26); g.quadraticCurveTo(256, my - 36, 306, my + 26); g.quadraticCurveTo(256, my + 6, 206, my + 26); g.closePath(); g.fillStyle = BOUCHE; g.fill(); g.lineWidth = 8; g.stroke(); break;
    case 'shock': rond(24, 32); break;
    case 'yawn': rond(28, 42); break;
    case 'small': rond(18, 13); break;
    case 'open': rond(26, 26); break;
    case 'scared': vague(40, 9); break;
    case 'worried': vague(28, 6); break;
    case 'determined': g.beginPath(); g.moveTo(222, my + 4); g.lineTo(290, my - 2); g.stroke(); break;
    case 'angry': g.beginPath(); g.moveTo(206, my + 24); g.quadraticCurveTo(256, my - 30, 306, my + 24); g.closePath(); g.fillStyle = BOUCHE; g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(200, my - 30, 112, 24); g.restore(); g.lineWidth = 8; g.stroke(); break;
    case 'smug': g.beginPath(); g.moveTo(222, my + 2); g.quadraticCurveTo(268, my + 14, 300, my - 18); g.stroke(); break;
    case 'sleepy': g.beginPath(); g.moveTo(236, my + 4); g.lineTo(276, my + 4); g.stroke(); break;
    default: g.beginPath(); g.moveTo(226, my); g.quadraticCurveTo(256, my + 10, 286, my); g.stroke();
  }
}
// expression -> [yeux, bouche, sourcils [inner, outer], extras]
const EXPR = {
  neutral: ['n', 'neutral', [0, 0]], smile: ['n', 'smile', [0, 0]], grin: ['n', 'grin', [-4, 0]], laugh: ['happy', 'laugh', [-8, -2]],
  sad: ['n', 'sad', [-16, 10], { shine: true }], cry: ['n', 'cry', [-18, 12], { shine: true, tears: true }],
  shock: ['wide', 'shock', [-30, -26]], scared: ['wide', 'scared', [-22, 8], { scared: true, sweat: true }],
  worried: ['n', 'worried', [-14, 8], { sweat: true }], determined: ['lid', 'determined', [14, -8]],
  angry: ['lid', 'angry', [20, -12], { vein: true }], blink: ['closed', 'smile', [0, 0]], sleepy: ['half', 'sleepy', [4, 4]],
  yawn: ['closed', 'yawn', [-6, 0]], look: ['n', 'smile', [0, 0], { look: [1, 0] }], love: ['heart', 'grin', [-6, -2], { blush: 2 }],
  stars: ['star', 'laugh', [-10, -4]], smug: ['sly', 'smug', [-6, 6], { browUp: true }], wink: ['wink', 'grin', [-4, 0]],
};
export const EXPRESSIONS = Object.keys(EXPR);
const faceCache = {};
// m = bouche qui parle (0 = celle de l'expression, 1 = petite ouverte, 2 = ouverte) ; look = regard [-1..1, -1..1]
export function faceTex(expr, f = {}, m = 0, look = [0, 0]) {
  const k = `${expr}|${m}|${look}|${JSON.stringify(f)}`; if (faceCache[k]) return faceCache[k];
  const [ek, mk, [bi, bo], ex = {}] = EXPR[expr] || EXPR.smile; const F = { ...f, ...ex };
  const L = ex.look || look, eyeY = 262, my = 388, xs = [178, 334];
  return (faceCache[k] = texture(g => {
    // joues roses (sous les yeux, vers l'extérieur)
    if (f.blush !== false) { g.fillStyle = `rgba(255,110,140,${(F.blush === 2 ? .7 : f.blush ? .55 : .42)})`; for (const x of [112, 400]) { ell(g, x, 340, 38, 21); g.fill(); } }
    if (f.freckles) { g.fillStyle = 'rgba(150,80,40,.6)'; for (const [x, y] of [[112, 316], [134, 332], [100, 336], [400, 316], [378, 332], [412, 336]]) { ell(g, x, y, 6, 6); g.fill(); } }
    xs.forEach((x, i) => oeil(g, x, eyeY, ek === 'wink' ? (i ? 'closed' : 'n') : ek === 'n' ? 'bean' : ek, F, L, i === 0));
    const bc = f.brow || INK, by = eyeY - 92;
    xs.forEach((x, i) => sourcil(g, x, by, i === 0, F.browUp && i === 0 ? -22 : bi, F.browUp && i === 0 ? -26 : bo, bc));
    if (f.glasses) { g.strokeStyle = '#2b2b33'; g.lineWidth = 10; for (const x of xs) { ell(g, x, eyeY, 64, 62); g.stroke(); } g.beginPath(); g.moveTo(xs[0] + 64, eyeY - 8); g.lineTo(xs[1] - 64, eyeY - 8); g.stroke(); }
    if (F.tears) { g.fillStyle = LARME; for (const x of xs) { g.beginPath(); g.moveTo(x - 14, eyeY + 44); g.quadraticCurveTo(x - 20, 470, x - 6, 512); g.lineTo(x + 16, 512); g.quadraticCurveTo(x + 18, 470, x + 14, eyeY + 44); g.fill(); } }
    if (F.sweat) { g.fillStyle = LARME; g.beginPath(); g.moveTo(436, 120); g.quadraticCurveTo(460, 170, 446, 186); g.quadraticCurveTo(424, 196, 416, 172); g.quadraticCurveTo(418, 150, 436, 120); g.fill(); }
    if (F.vein) { g.strokeStyle = '#e8343c'; g.lineWidth = 10; for (const [a, b, c2, d2] of [[392, 92, 414, 114], [434, 92, 412, 114], [392, 140, 414, 118], [434, 140, 412, 118]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c2) / 2 + 4, (b + d2) / 2 + 4, c2, d2); g.stroke(); } }
    if (f.mustache) { g.fillStyle = f.mustache; ell(g, 222, my - 30, 42, 16, -.2); g.fill(); ell(g, 290, my - 30, 42, 16, .2); g.fill(); }
    bouche(g, m === 1 ? 'small' : m === 2 ? 'open' : mk, my);
  }));
}

// plan du visage collé sur l'avant arrondi de la tête (boîte w×h×d de rayon r) : il épouse la courbe, vu de face comme de côté
function planVisage(w, h, d, r, taille, dy) {
  const g = new THREE.PlaneGeometry(taille, taille, 20, 20), p = g.attributes.position, fx = w / 2 - r, fy = h / 2 - r;
  for (let i = 0; i < p.count; i++) {
    const dx = Math.max(0, Math.abs(p.getX(i)) - fx), dz = Math.max(0, Math.abs(p.getY(i) + dy) - fy), q = dx * dx + dz * dz;
    p.setZ(i, (q < r * r ? Math.sqrt(r * r - q) : 0) - r + d / 2 + .012);
  }
  g.computeVertexNormals(); return g;
}

// ---------- coiffures (dans le repère de la tête, avant agrandissement) ----------
const COIFFURES = {
  short(mk, hc) { mk(rbox(1.5, .5, 1.44, .24), hc, 0, 1.33, -.02); mk(rbox(1.5, .95, .45, .2), hc, 0, .98, -.52); mk(rbox(1.5, .36, .5, .16), hc, 0, 1.22, .5).rotation.x = -.2; },
  messy(mk, hc) { mk(rbox(1.5, .55, 1.46, .24), hc, 0, 1.33, -.02); mk(rbox(1.5, 1, .45, .2), hc, 0, .98, -.52); for (let i = 0; i < 4; i++) mk(rbox(.55, .5, .7, .22), hc, -.5 + i * .34, 1.42 + (i % 2) * .12, .42 - (i % 2) * .2).rotation.set(-.4, 0, (i - 1.5) * .3); },
  bun(mk, hc) { mk(rbox(1.5, .55, 1.46, .26), hc, 0, 1.3, -.04); mk(rbox(1.52, .9, .5, .2), hc, 0, .95, -.5); mk(new THREE.SphereGeometry(.48, 18, 14), hc, 0, 1.75, -.4); for (const s of [-1, 1]) mk(rbox(.3, .6, 1.1, .14), hc, s * .72, .95, -.05); },
  long(mk, hc) { mk(rbox(1.52, .55, 1.46, .24), hc, 0, 1.33, -.02); mk(rbox(1.56, 2, .5, .22), hc, 0, .3, -.52); for (const s of [-1, 1]) mk(rbox(.3, 1.7, 1, .14), hc, s * .76, .45, -.05); mk(rbox(1.3, .32, .4, .15), hc, 0, 1.2, .52).rotation.x = -.25; },
  cap(mk, hc, o) { const c = o.capColor || '#e8333a'; mk(rbox(1.5, .58, 1.46, .26), c, 0, 1.35, -.02); mk(rbox(1.34, .14, .85, .07), c, 0, 1.15, .92); mk(new THREE.SphereGeometry(.12, 10, 8), '#ffffff', 0, 1.66, 0); },
  tophat(mk) { mk(new THREE.CylinderGeometry(.78, .78, .12, 24), '#1c1c22', 0, 1.36, 0); mk(new THREE.CylinderGeometry(.56, .56, 1.3, 24), '#1c1c22', 0, 2, 0); mk(new THREE.CylinderGeometry(.57, .57, .2, 24), '#d0303a', 0, 1.55, 0); },
  toque(mk) { mk(new THREE.CylinderGeometry(.62, .55, 1, 18), '#ffffff', 0, 1.75, 0); mk(new THREE.SphereGeometry(.85, 18, 12), '#ffffff', 0, 2.3, 0).scale.y = .6; },
  tuft(mk, hc) { mk(new THREE.SphereGeometry(.22, 10, 8), hc, 0, 1.42, .2); },
  grey(mk, hc) { mk(rbox(1.5, .5, 1.44, .26), hc, 0, 1.3, -.02); for (const s of [-1, 1]) mk(rbox(.36, .9, 1.2, .18), hc, s * .72, .95, -.05); mk(rbox(1.5, .9, .45, .22), hc, 0, .98, -.52); },
  spiky(mk, hc) {                                  // pics en éventail
    mk(rbox(1.5, .5, 1.46, .24), hc, 0, 1.3, -.02); mk(rbox(1.5, .95, .45, .2), hc, 0, .98, -.52);
    for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .34; mk(new THREE.ConeGeometry(.24, .85, 8), hc, Math.sin(a) * .62, 1.6 + Math.cos(a) * .12, .18 - (i % 2) * .4).rotation.set(-.35 - (i % 2) * .35, 0, -a * 1.1); }
    mk(rbox(1.3, .3, .4, .14), hc, 0, 1.22, .52).rotation.x = -.3;
  },
  pigtails(mk, hc) { COIFFURES.short(mk, hc); for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(.38, 16, 12), hc, s * .95, 1.0, -.25); mk(new THREE.SphereGeometry(.12, 8, 6), '#ff5a8a', s * .78, 1.12, -.2); } },
  afro(mk, hc) { const r = [[0, 1.45, -.1, .78], [-.55, 1.2, -.15, .6], [.55, 1.2, -.15, .6], [0, 1.1, -.55, .7], [-.4, 1.55, .25, .42], [.4, 1.55, .25, .42]]; for (const [x, y, z, s] of r) mk(new THREE.SphereGeometry(s, 16, 12), hc, x, y, z); },
};
export const COIFFURES_NOMS = Object.keys(COIFFURES);

export function makeChar(name, o = {}) {
  const skin = SKINS[o.skin || 'a'] || o.skin; const root = new THREE.Group(); root.name = name; scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const S = o.scale || 1; root.scale.setScalar(S);
  const mk = (geo, color, x, y, z, p, mo) => mesh(geo, mat(color, mo || VERNIS), x, y, z, p);
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(.5, HANCHE, 0); legR.position.set(-.5, HANCHE, 0); body.add(legL, legR);
  for (const l of [legL, legR]) {
    mk(rbox(.98, 1.38, .98, .3), o.pants, 0, -.66, 0, l);
    mk(rbox(1.08, .42, 1.26, .2), o.shoes || '#2a2a2e', 0, -1.34, .1, l, o.lead ? { m: .7, r: .35 } : undefined);
    if (o.lead) mk(rbox(1.4, .8, 1.7, .2), '#6c7078', 0, -1.15, .1, l, { m: .8, r: .3 });
  }
  const torso = mk(rbox(2, 1.78, 1.16, .34), o.shirt, 0, HANCHE + .89, 0, body);
  if (o.tie) mk(rbox(.3, 1.1, .1, .04), o.tie, 0, 2.62, .6, body);
  if (o.apron) mk(rbox(1.6, 2, .1, .05), o.apron, 0, 2.25, .6, body);
  if (o.hood) mk(rbox(1.6, .8, .6, .28), o.shirt, 0, 3.15, -.62, body);
  if (o.zip) mk(rbox(.12, 1.6, .06, .02), o.zip, 0, 2.44, .6, body);
  if (o.scarf) mk(new THREE.TorusGeometry(.78, .3, 10, 24), o.scarf, 0, 3.32, 0, body).rotation.x = Math.PI / 2;
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(1.48, EPAULE, 0); armR.position.set(-1.48, EPAULE, 0); body.add(armL, armR);
  for (const a of [armL, armR]) { mk(rbox(.92, 1.45, .92, .3), o.sleeve || o.shirt, 0, -.68, 0, a); mk(rbox(.88, .62, .88, .3), skin, 0, -1.6, 0, a, PEAU); }
  const head = new THREE.Group(); head.position.set(0, COU, 0); head.scale.setScalar(TETE); body.add(head);
  mk(rbox(1.38, 1.3, 1.3, .42, 4), skin, 0, .68, 0, head, PEAU);
  const f = { ...(o.face || {}) }; if (!f.brow && o.hairColor && !['tophat', 'toque', 'cap'].includes(o.hair)) f.brow = new THREE.Color(o.hairColor).multiplyScalar(.7).getStyle();
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex('smile', f), transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = new THREE.Mesh(planVisage(1.38, 1.3, 1.3, .42, 1.2, -.02), faceMat); face.position.set(0, .66, 0); head.add(face);
  const hc = o.hairColor || '#3b2a20'; const coiffure = COIFFURES[o.hair];
  if (coiffure) coiffure((geo, color, x, y, z) => mk(geo, color, x, y, z, head), hc, o);
  else if (o.hair) console.error(`coiffure inconnue « ${o.hair} » : ${COIFFURES_NOMS.join(', ')}`);
  const tagAnchor = new THREE.Object3D(); tagAnchor.position.set(0, 6.4, 0); root.add(tagAnchor);
  const c = { name, root, body, legL, legR, armL, armR, head, torso, faceMat, f, tagAnchor, o, expr: 'smile', blinkSeed: (name.length * 7.3) % 5 };
  c.cluster = makeCluster(o.maxBalloons || 60, name.length * 31 + 7, o.palette);
  root.add(c.cluster.group);
  actors[name] = c; return c;
}
const inconnus = new Set();                        // une erreur par nom inconnu, pas une par image
export function face(c, expr) {
  if (!EXPR[expr] && !inconnus.has(expr)) { inconnus.add(expr); console.error(`visage inconnu « ${expr} » : ${EXPRESSIONS.join(', ')}`); }
  c.expr = expr;
}

// la bouche qui parle : une syllabe toutes les ~0,1 s, toujours la même suite pour un même t (déterministe)
const SYLLABES = [1, 2, 1, 0, 2, 2, 1, 0, 1, 2, 0, 1];
function applyFace(c, t, o) {
  let e = c.expr; const bp = (t + c.blinkSeed) % 3.7;
  if (bp < .12 && !['laugh', 'blink', 'yawn', 'shock', 'sleepy', 'scared', 'love', 'stars', 'wink', 'cry'].includes(e)) e = 'blink';
  const m = o.talk ? SYLLABES[Math.floor((t + c.blinkSeed) * 10) % SYLLABES.length] : 0;
  const q = v => Math.round(Math.max(-1, Math.min(1, v || 0)) * 4) / 4;
  c.faceMat.map = faceTex(e, c.f, m, o.regard ? [q(o.regard[0]), q(o.regard[1])] : [0, 0]);
}

// les émotions font bouger le corps (rire qui secoue, frisson de peur, tête basse quand on est triste…) ; calme: true pour l'éviter
function emotion(c, t, e) {
  const { body, head } = c, s = Math.sin;
  switch (e) {
    case 'laugh': body.rotation.z += s(t * 17) * .045; head.rotation.x -= .14 + s(t * 17) * .04; body.position.y += Math.abs(s(t * 17)) * .06; break;
    case 'cry': head.rotation.x += .16; body.position.y += Math.abs(s(t * 9)) * .06; break;
    case 'sad': head.rotation.x += .16; body.rotation.x += .05; break;
    case 'shock': head.rotation.x -= .1; body.rotation.x -= .07; break;
    case 'scared': body.position.x += s(t * 41) * .035; head.rotation.x += .05; break;
    case 'angry': body.position.x += s(t * 29) * .022; head.rotation.x += .1; break;
    case 'determined': head.rotation.x += .07; break;
    case 'love': case 'stars': body.position.y += Math.abs(s(t * 7)) * .14; head.rotation.z += s(t * 3.5) * .09; break;
    case 'smug': head.rotation.z += .11; head.rotation.x -= .06; break;
    case 'grin': head.rotation.z += s(t * 2.4) * .04; break;
  }
}

// pose : réinitialise puis applique
export function pose(c, t, o = {}) {
  const { legL, legR, armL, armR, head, body } = c;
  for (const p of [legL, legR, armL, armR, head, body]) p.rotation.set(0, 0, 0);
  body.position.set(0, 0, 0); body.scale.set(1, 1, 1);
  const br = Math.sin(t * 2.2 + c.blinkSeed);
  armL.rotation.z = .08 + br * .02; armR.rotation.z = -.08 - br * .02; head.rotation.x = br * .025; head.rotation.z = Math.sin(t * 1.1 + c.blinkSeed) * .025;
  body.scale.y = 1 + br * .012;                    // respiration
  if (o.walk !== undefined) {
    const amp = o.run ? 1.0 : .62, s = Math.sin(o.walk) * amp, b = Math.abs(Math.cos(o.walk));
    legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s * .9; armR.rotation.x = s * .9;
    body.position.y = b * (o.run ? .3 : .16); body.scale.y = 1 + (b - .5) * (o.run ? .06 : .035); head.rotation.z += Math.sin(o.walk) * .05;
    if (o.run) body.rotation.x = .22;
  }
  if (o.hop !== undefined) {                       // petits sauts de joie (phase, comme walk) : écrasé au sol, étiré en l'air
    const h = Math.abs(Math.sin(o.hop)); body.position.y += h * 1.1; body.scale.y = h < .18 ? .9 + h * .55 : 1 + h * .06;
    armL.rotation.set(-2.6 * h, 0, .5); armR.rotation.set(-2.6 * h, 0, -.5); legL.rotation.x = -.3 * h; legR.rotation.x = -.3 * h;
  }
  if (o.sit) { legL.rotation.x = legR.rotation.x = -Math.PI / 2; body.position.y = ASSIS; }
  if (o.armL) { armL.rotation.x = o.armL[0]; armL.rotation.z = o.armL[1] ?? armL.rotation.z; }
  if (o.armR) { armR.rotation.x = o.armR[0]; armR.rotation.z = o.armR[1] ?? armR.rotation.z; }
  if (o.legL) legL.rotation.x = o.legL; if (o.legR) legR.rotation.x = o.legR;
  if (o.yaw) head.rotation.y = o.yaw; if (o.pitch) head.rotation.x = o.pitch; if (o.roll) head.rotation.z = o.roll;
  if (o.lean) body.rotation.x = o.lean; if (o.tilt) body.rotation.z = o.tilt;
  if (o.lift) body.position.y += o.lift;
  if (o.face) face(c, o.face);
  if (!o.calme) emotion(c, t, c.expr);
  applyFace(c, t, o);
}

// ---------- visages pour les animaux, monstres et objets vivants ----------
// Deux grands yeux brillants en volume (blanc, pupille, reflets), regard vers +z. Renvoie un groupe avec :
//   g.cligne(k)  0 = ouverts, 1 = fermés ;   g.regarde(x, y)  pupilles vers -1..1.
const blancM = () => mat('#ffffff', { vernis: .9, r: .2 }), refletM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
export function yeux(parent, { x = 0, y = 0, z = 0, ecart = .5, taille = .32, pupille = INK, iris = null } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const oeils = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.x = s * ecart / 2; g.add(e);
    mesh(new THREE.SphereGeometry(taille, 20, 16), blancM(), 0, 0, 0, e).scale.set(1, 1.15, .55);
    const p = new THREE.Group(); e.add(p);
    mesh(new THREE.SphereGeometry(taille * .66, 18, 14), mat(iris || pupille, { vernis: 1, r: .15 }), 0, -taille * .06, taille * .3, p).scale.set(1, 1.15, .5);
    if (iris) mesh(new THREE.SphereGeometry(taille * .38, 14, 10), mat(pupille, { r: .2 }), 0, -taille * .06, taille * .42, p).scale.set(1, 1.15, .4);
    const r1 = new THREE.Mesh(new THREE.SphereGeometry(taille * .2, 10, 8), refletM); r1.position.set(-taille * .22, taille * .25, taille * .55); p.add(r1);
    const r2 = new THREE.Mesh(new THREE.SphereGeometry(taille * .09, 8, 6), refletM); r2.position.set(taille * .2, -taille * .25, taille * .55); p.add(r2);
    oeils.push({ e, p });
  }
  g.cligne = k => { for (const { e } of oeils) e.scale.y = Math.max(.08, 1 - k); };
  g.regarde = (rx = 0, ry = 0) => { for (const { p } of oeils) p.position.set(rx * taille * .28, ry * taille * .22, 0); };
  return g;
}
// Un visage dessiné (mêmes expressions que les personnages) à coller sur une face plate : soleil, nuage, robot, gâteau…
// Renvoie le plan ; changer d'expression : WD.visageExpr(plan, 'laugh', t, {talk: true}).
export function visageObjet(parent, { x = 0, y = 0, z = 0, taille = 1, expr = 'smile', f = {} } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(taille, taille), new THREE.MeshStandardMaterial({ map: faceTex(expr, f), transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(x, y, z); m.castShadow = false; m.userData = { f, seed: (x * 7 + y * 3) % 5 }; parent.add(m); return m;
}
export function visageExpr(m, expr, t = 0, o = {}) {
  const bp = (t + m.userData.seed) % 3.9; const e = bp < .12 && ['smile', 'grin', 'neutral', 'sad', 'worried'].includes(expr) ? 'blink' : expr;
  m.material.map = faceTex(e, m.userData.f, o.talk ? SYLLABES[Math.floor((t + m.userData.seed) * 10) % SYLLABES.length] : 0);
}
