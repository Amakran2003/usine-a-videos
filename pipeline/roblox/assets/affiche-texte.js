// Affiche à texte : grande affiche en papier (≈3,6 × 5) avec plusieurs lignes de texte bien lisibles (titre, date, défi…) de couleurs et tailles différentes, bordure colorée, étoiles et coins scotchés, à coller sur un palmier, un mur ou un poteau, face vers +z. Options : lignes ([[texte, couleur, taille relative], …]), fond, bord, largeur, hauteur, poteau (true/false : sur un poteau planté).
export const meta = { nom: 'affiche-texte', options: { lignes: [['RECORD', '#e8322a', 1.2], ['SAMEDI', '#1f6fd0', 1]], fond: '#fff8e6', bord: '#ff7a1a', largeur: 3.6, hauteur: 5, poteau: false } };
// sans poteau : centre de l'affiche à l'origine ; avec poteau : posée au sol, bas de l'affiche à y = 2
export function build(WD, o = {}) {
  const T = WD.THREE; const opt = { ...meta.options, ...o }; const g = new T.Group(); g.name = 'affiche'; const L = opt.largeur, H = opt.hauteur;
  const y0 = opt.poteau ? 2 + H / 2 : 0;
  if (opt.poteau) WD.mesh(WD.rbox(.3, 2 + H, .3, .08), WD.mat('#8a5a32'), 0, (2 + H) / 2, -.25, g);
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * H / L); const x = c.getContext('2d'), W = c.width, Hh = c.height;
  x.fillStyle = opt.fond; x.fillRect(0, 0, W, Hh); x.strokeStyle = opt.bord; x.lineWidth = 26; x.strokeRect(13, 13, W - 26, Hh - 26);
  x.fillStyle = opt.bord; for (const [sx, sy] of [[60, 60], [W - 60, 60], [60, Hh - 60], [W - 60, Hh - 60]]) { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 11 : 26; x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } x.fill(); }
  const tot = opt.lignes.reduce((a, l) => a + (l[2] || 1), 0), zone = Hh - 150; let y = 75;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [txt, col, k = 1] of opt.lignes) {
    const lh = zone * k / tot; let s = Math.min(lh * .78, 150); x.font = `${s}px "Archivo Black"`;
    while (x.measureText(txt).width > W * .8) { s -= 3; x.font = `${s}px "Archivo Black"`; }
    x.fillStyle = col; x.fillText(txt, W / 2, y + lh / 2); y += lh;
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const p = WD.mat(opt.fond); WD.mesh(new T.BoxGeometry(L, H, .06), [p, p, p, p, new T.MeshStandardMaterial({ map: tex, roughness: .85 }), p], 0, y0, 0, g);
  for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const s = WD.mesh(WD.rbox(.7, .25, .04, .02), WD.mat('#e8e2c8', { t: true, o: .85 }), sx * (L / 2 - .15), y0 + sy * (H / 2 - .1), .05, g); s.rotation.z = sx * sy * .7; }
  return g;
}
