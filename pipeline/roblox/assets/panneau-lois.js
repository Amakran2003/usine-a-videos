// Panneau des lois : grand panneau d'affichage sur deux pieds (≈7 de haut) avec un titre et un dessin simple (deux têtes et une étoile qui passe de l'une à l'autre), pour montrer une règle du jeu de la ville. Options : titre, legende, fond, cadre, dessin ('offrir', 'parapluie' : un nuage pleut sur un parapluie ouvert puis un enfant le tient en laisse, ou null), taille ; anime(g, t, {brille}) le fait s'illuminer.
export const meta = { nom: 'panneau-lois', options: { titre: 'LOIS DU JEU', legende: 'OFFRIR 1 NIVEAU', fond: '#fffaf0', cadre: '#2b59c3', dessin: 'offrir', taille: 1 } };
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.scale.setScalar(opt.taille);
  const c = document.createElement('canvas'); c.width = 768; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = opt.fond; x.fillRect(0, 0, 768, 512); x.fillStyle = opt.cadre; x.fillRect(0, 0, 768, 110);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = '78px "Archivo Black"'; x.fillText(opt.titre, 384, 60);
  if (opt.dessin === 'offrir') {
    const head = (hx, col, n) => { x.fillStyle = '#f5d0b0'; x.fillRect(hx - 60, 250, 120, 115); x.fillStyle = col; x.fillRect(hx - 70, 365, 140, 70); x.fillStyle = '#1c1a1a'; x.fillRect(hx - 30, 290, 14, 22); x.fillRect(hx + 16, 290, 14, 22);
      x.font = '64px "Archivo Black"'; x.lineWidth = 10; x.strokeStyle = '#16163a'; x.strokeText(n, hx, 200); x.fillStyle = '#28c8ff'; x.fillText(n, hx, 200); };
    head(170, '#ff5a5f', '-1'); head(598, '#ffd23a', '+1');
    x.strokeStyle = '#ffb400'; x.lineWidth = 12; x.setLineDash([22, 16]); x.beginPath(); x.moveTo(240, 220); x.quadraticCurveTo(384, 110, 525, 220); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#ffb400'; x.beginPath(); x.moveTo(540, 235); x.lineTo(500, 222); x.lineTo(530, 195); x.fill();
    const st = (sx, sy, r) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, rr = k % 2 ? r * .45 : r; x.lineTo(sx + Math.sin(a) * rr, sy - Math.cos(a) * rr); } x.closePath(); x.fill(); };
    x.fillStyle = '#ffd23a'; st(384, 160, 40); x.strokeStyle = '#b07a00'; x.lineWidth = 5; x.stroke();
    x.fillStyle = opt.cadre; x.font = '50px "Archivo Black"'; x.fillText(opt.legende, 384, 470);
  }
  if (opt.dessin === 'parapluie') {                   // un nuage pleut sur un parapluie ouvert, puis l'enfant le tient en laisse
    const nuage = (cx, cy, s) => { x.fillStyle = '#ffffff'; x.strokeStyle = '#6a7a9a'; x.lineWidth = 6; x.beginPath(); for (const [dx, dy, r] of [[-38, 8, 30], [0, -10, 40], [40, 8, 30]]) { x.moveTo(cx + (dx + r) * s, cy + dy * s); x.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); } x.fill(); x.stroke(); x.fillRect(cx - 60 * s, cy + 6 * s, 120 * s, 30 * s); };
    nuage(210, 175, 1.2); x.fillStyle = '#3ab0ff'; for (let k = 0; k < 9; k++) x.fillRect(150 + (k % 5) * 30, 240 + Math.floor(k / 5) * 34 + (k % 2) * 12, 7, 22);
    x.fillStyle = '#ffd23a'; x.strokeStyle = '#b07a00'; x.lineWidth = 6; x.beginPath(); x.moveTo(110, 340); x.quadraticCurveTo(210, 260, 310, 340); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#5a4a3a'; x.lineWidth = 8; x.beginPath(); x.moveTo(210, 340); x.lineTo(210, 420); x.arc(195, 420, 15, 0, Math.PI); x.stroke();
    x.strokeStyle = opt.cadre; x.lineWidth = 12; x.beginPath(); x.moveTo(350, 300); x.lineTo(450, 300); x.stroke(); x.fillStyle = opt.cadre; x.beginPath(); x.moveTo(475, 300); x.lineTo(445, 280); x.lineTo(445, 320); x.fill();
    x.fillStyle = '#f5d0b0'; x.fillRect(560, 300, 80, 76); x.fillStyle = '#7fe0b8'; x.fillRect(550, 376, 100, 64); x.fillStyle = '#1c1a1a'; x.fillRect(580, 326, 10, 16); x.fillRect(610, 326, 10, 16);
    x.strokeStyle = '#6a7a9a'; x.lineWidth = 4; x.beginPath(); x.moveTo(650, 390); x.lineTo(650, 230); x.stroke(); nuage(650, 190, .8);
    x.fillStyle = opt.cadre; x.font = '50px "Archivo Black"'; x.fillText(opt.legende, 384, 470);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const fr = WD.mat(opt.cadre);
  for (const s of [-1, 1]) WD.mesh(WD.rbox(.45, 7, .45, .1), fr, s * 3.3, 3.5, -.1, g);
  WD.mesh(WD.rbox(7.4, 5, .35, .12), fr, 0, 4.6, -.1, g);
  const fm = new T.MeshStandardMaterial({ map: t, roughness: .7, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 });
  const face = new T.Mesh(new T.PlaneGeometry(6.9, 4.6), fm); face.position.set(0, 4.6, .09); face.castShadow = false; g.add(face);
  g.userData.fm = fm;
  return g;
}
// facultatif : brille (0..1) = le panneau s'illumine (la loi s'applique)
export function anime(g, t, o = {}) { const b = o.brille || 0; if (g.userData.fm) g.userData.fm.emissiveIntensity = b * (.55 + .25 * Math.sin(t * 7)); }
